from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Barrier
import json
import os
import subprocess
import sys

from fastapi.testclient import TestClient
import pytest

from backend.app.main import create_app
from backend.app.shop import calculate_shipping_fee


ROOT = Path(__file__).resolve().parents[2]
CUSTOMER = {
    "fullName": "Khách kiểm thử",
    "phone": "0900000000",
    "email": "test@example.com",
    "address": "Địa chỉ kiểm thử",
}


@pytest.fixture
def client(tmp_path):
    with TestClient(create_app(tmp_path / "shop.sqlite")) as client:
        yield client


def products_by_id(client):
    response = client.get("/api/products")
    assert response.status_code == 200
    return {product["id"]: product for product in response.json()}


def place_order(client, cart, customer=CUSTOMER):
    return client.post("/api/orders", json={"cart": cart, "customer": customer})


@pytest.mark.parametrize(("subtotal", "fee"), [(190_000, 30_000), (499_999, 30_000), (500_000, 0), (500_001, 0)])
def test_shipping_threshold(subtotal, fee):
    assert calculate_shipping_fee(subtotal) == fee


def test_initial_catalog_and_images_match_seed(client):
    seed = json.loads((ROOT / "seed/seed-products.json").read_text(encoding="utf-8"))
    categories = {row["slug"]: row["name"] for row in seed["categories"]}
    catalog = products_by_id(client)
    assert list(catalog) == [product["id"] for product in seed["products"]]
    for product in seed["products"]:
        saved = catalog[product["id"]]
        assert {key: saved[key] for key in product} == {
            **product, "category": categories[product["category"]], "image": f"/seed/{product['image']}",
        }
        assert client.get(saved["image"]).content == (ROOT / "seed" / product["image"]).read_bytes()
    assert client.get("/api/orders").json() == []


def test_order_survives_restart_and_uses_price_snapshot(tmp_path):
    database = tmp_path / "shop.sqlite"
    with TestClient(create_app(database)) as client:
        assert place_order(client, [{"productId": "d09", "quantity": 2, "price": 1}]).status_code == 422
        result = place_order(client, [{"productId": "d09", "quantity": 2}])
        assert result.status_code == 201, result.text
        placed = result.json()["order"]
        assert placed["status"] == "New"
        assert (placed["subtotal"], placed["shippingFee"], placed["total"]) == (380_000, 30_000, 410_000)
        assert placed["items"][0]["price"] == 190_000
        product = products_by_id(client)["d09"]
        assert product["stock"] == 28
        product.pop("id")
        changed = client.put("/api/products/d09", json={**product, "price": 200_000})
        assert changed.status_code == 200, changed.text

    with TestClient(create_app(database)) as client:
        assert client.get("/api/orders").json() == [placed]
        assert (products_by_id(client)["d09"]["stock"], products_by_id(client)["d09"]["price"]) == (28, 200_000)


def test_invalid_orders_do_not_change_inventory(client):
    original = products_by_id(client)
    charger = {"productId": "d09", "quantity": 1}
    missing_address = place_order(client, [charger], {**CUSTOMER, "address": " "})
    assert missing_address.status_code == 422
    invalid_quantity = place_order(client, [{**charger, "quantity": 0}])
    assert invalid_quantity.status_code == 422
    unavailable = place_order(client, [charger, {"productId": "d03", "quantity": 1}])
    assert unavailable.status_code == 409
    duplicates = place_order(client, [{**charger, "quantity": 20}, {**charger, "quantity": 11}])
    assert duplicates.status_code == 409
    assert products_by_id(client) == original
    assert client.get("/api/orders").json() == []


def test_concurrent_orders_cannot_oversell(client):
    ready = Barrier(2, timeout=5)

    def buy_twenty():
        ready.wait()
        return place_order(client, [{"productId": "d09", "quantity": 20}]).status_code

    with ThreadPoolExecutor(max_workers=2) as pool:
        first = pool.submit(buy_twenty)
        second = pool.submit(buy_twenty)
        assert sorted([first.result(), second.result()]) == [201, 409]

    assert products_by_id(client)["d09"]["stock"] == 10
    assert len(client.get("/api/orders").json()) == 1


def test_create_edit_and_reset_shop(tmp_path):
    database = tmp_path / "shop.sqlite"
    product = {
        "name": "Laptop kiểm thử", "category": "Laptop", "grade": "B", "battery": 0,
        "price": 500_000, "stock": 1, "image": "", "featured": False, "description": "Máy kiểm thử",
    }
    with TestClient(create_app(database)) as client:
        assert client.post("/api/products", json={**product, "battery": None}).status_code == 422
        result = client.post("/api/products", json=product)
        assert result.status_code == 201, result.text
        product_id = result.json()["id"]
        updated = client.put(f"/api/products/{product_id}", json={**product, "grade": "A", "battery": 91})
        assert updated.status_code == 200, updated.text
        assert products_by_id(client)[product_id]["battery"] == 91
        assert place_order(client, [{"productId": "d09", "quantity": 1}]).status_code == 201
        assert client.delete("/api/products/d03").status_code == 204

    subprocess.run([sys.executable, "-m", "backend.seed"], cwd=ROOT,
                   env={**os.environ, "TAKE_OWNERSHIP_DB": str(database)}, check=True)
    with TestClient(create_app(database)) as client:
        assert len(products_by_id(client)) == 10
        assert products_by_id(client)["d03"]["stock"] == 0
        assert products_by_id(client)["d09"]["stock"] == 30
        assert client.get("/api/orders").json() == []


@pytest.mark.parametrize(("field", "value"), [
    ("phone", "1234567890"),
    ("phone", "090123456"),
    ("phone", "0901 234 567"),
    ("email", "khoa@example"),
    ("email", "khoa@a..vn"),
])
def test_invalid_contact_formats_do_not_create_an_order(client, field, value):
    result = place_order(client, [{"productId": "d09", "quantity": 2}], {**CUSTOMER, field: value})
    assert result.status_code == 422
    assert result.json()["detail"][0]["loc"] == ["body", "customer", field]
    assert products_by_id(client)["d09"]["stock"] == 30
    assert client.get("/api/orders").json() == []


def test_lookup_selects_one_phone_and_keeps_customer_details_private(client):
    cart = [{"productId": "d09", "quantity": 1}]
    first = place_order(client, cart).json()["order"]
    other = place_order(client, cart, {**CUSTOMER, "phone": "0912345678"}).json()["order"]
    last = place_order(client, cart, {**CUSTOMER, "email": "khoa+test@sub.example.test"}).json()["order"]

    result = client.post("/api/orders/lookup", json={"phone": f' {CUSTOMER["phone"]} '})
    assert result.status_code == 200
    summary_keys = ("code", "status", "createdAt")
    assert result.json() == [{key: order[key] for key in summary_keys} for order in (last, first)]
    assert client.post("/api/orders/lookup", json={"phone": other["customer"]["phone"]}).json()[0]["code"] == other["code"]
    assert client.post("/api/orders/lookup", json={"phone": "0999999999"}).json() == []


def test_concurrent_cancellations_restore_stock_once(client):
    result = place_order(client, [{"productId": "d09", "quantity": 2}])
    order = result.json()["order"]
    url = f'/api/orders/{order["id"]}/status'
    assert client.patch(url, json={"status": "Shipping"}).json()["order"]["status"] == "Shipping"
    assert products_by_id(client)["d09"]["stock"] == 28
    ready = Barrier(2, timeout=5)

    def cancel():
        ready.wait()
        return client.patch(url, json={"status": "Cancelled"})

    with ThreadPoolExecutor(max_workers=2) as pool:
        first, second = pool.submit(cancel), pool.submit(cancel)
        for response in (first.result(), second.result()):
            assert response.status_code == 200, response.text
            assert response.json()["order"]["status"] == "Cancelled"
    assert products_by_id(client)["d09"]["stock"] == 30
    assert client.post("/api/orders/lookup", json={"phone": CUSTOMER["phone"]}).json()[0]["status"] == "Cancelled"

    reopened = client.patch(url, json={"status": "New"})
    assert reopened.status_code == 200, reopened.text
    assert reopened.json()["order"]["total"] == order["total"]
    assert products_by_id(client)["d09"]["stock"] == 28


def test_reopening_rolls_back_if_another_item_is_no_longer_available(client):
    cart = [{"productId": "d01", "quantity": 1}, {"productId": "d09", "quantity": 2}]
    order_id = place_order(client, cart).json()["order"]["id"]
    url = f"/api/orders/{order_id}/status"
    assert client.patch(url, json={"status": "Cancelled"}).status_code == 200
    product = products_by_id(client)["d09"]
    product.pop("id")
    assert client.put("/api/products/d09", json={**product, "stock": 1}).status_code == 200
    stock_before = products_by_id(client)

    assert client.patch(url, json={"status": "New"}).status_code == 409
    assert products_by_id(client) == stock_before
    assert client.get("/api/orders").json()[0]["status"] == "Cancelled"


def test_deleted_product_stays_hidden_after_restart_and_keeps_order_history(tmp_path):
    database = tmp_path / "shop.sqlite"
    cart = [{"productId": "d09", "quantity": 2}]
    with TestClient(create_app(database)) as client:
        order = place_order(client, cart).json()["order"]
        assert client.delete("/api/products/d09").status_code == 204
        assert "d09" not in products_by_id(client)
        assert place_order(client, cart).status_code == 409

    with TestClient(create_app(database)) as client:
        assert "d09" not in products_by_id(client)
        assert client.get("/api/orders").json() == [order]
        url = f'/api/orders/{order["id"]}/status'
        cancelled = client.patch(url, json={"status": "Cancelled"})
        assert cancelled.status_code == 200, cancelled.text
        assert cancelled.json()["order"]["items"] == order["items"]
        assert "d09" not in products_by_id(client)
        assert client.patch(url, json={"status": "New"}).status_code == 409
