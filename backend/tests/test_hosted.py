from fastapi.testclient import TestClient

from backend.app.database import make_engine
from backend.app.main import create_app


def test_hosted_preview_has_catalog_and_blocks_order_operations(tmp_path, monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.setenv("TAKE_OWNERSHIP_ADMIN_PASSWORD", "test-password")
    with TestClient(create_app(hosted_engine=make_engine(tmp_path / "demo.sqlite"), preview=True)) as client:
        assert len(client.get("/api/products").json()) == 10
        response = client.post("/api/chat", json={"message": "Cách đặt hàng"})
        assert "bản demo" in response.json()["reply"]
        assert client.post("/api/orders", json={}).status_code == 403
        assert client.post("/api/orders/lookup", json={}).status_code == 403
        assert client.get("/api/orders", auth=("admin", "test-password")).status_code == 403


def test_hosted_management_requires_admin_auth(tmp_path, monkeypatch):
    monkeypatch.setenv("TAKE_OWNERSHIP_ADMIN_PASSWORD", "test-password")
    with TestClient(create_app(hosted_engine=make_engine(tmp_path / "hosted.sqlite"))) as client:
        assert client.get("/api/orders").status_code == 401
        assert client.get("/api/orders", auth=("admin", "wrong-password")).status_code == 401
        assert client.delete("/api/products/d09").status_code == 401
        response = client.get("/api/orders", auth=("admin", "test-password"))
        assert response.status_code == 200
        assert response.headers["cache-control"] == "no-store"

    monkeypatch.delenv("TAKE_OWNERSHIP_ADMIN_PASSWORD")
    with TestClient(create_app(hosted_engine=make_engine(tmp_path / "hosted.sqlite"))) as client:
        assert client.get("/api/orders").status_code == 403
