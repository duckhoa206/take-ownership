from collections import defaultdict
from datetime import UTC, datetime
from uuid import uuid4

from fastapi import HTTPException
from sqlalchemy import insert, select, update
from sqlalchemy.engine import Connection, Engine, RowMapping

from .database import CATEGORY_LABELS, IMAGE_URL_PREFIX, order_items, orders, products
from .schemas import MAX_SAFE_INTEGER, OrderInput, ProductInput

FREE_SHIPPING_THRESHOLD = 500_000
STANDARD_SHIPPING_FEE = 30_000


def calculate_shipping_fee(subtotal: int) -> int:
    return 0 if subtotal >= FREE_SHIPPING_THRESHOLD else STANDARD_SHIPPING_FEE


def _product_json(row: RowMapping) -> dict:
    return dict(row) | {
        "category": CATEGORY_LABELS[row["category"]],
        "image": IMAGE_URL_PREFIX + row["image"] if row["image"] else "",
    }


def _products_json(connection: Connection) -> list[dict]:
    return [_product_json(row) for row in connection.execute(
        select(products).order_by(products.c.id),
    ).mappings()]


def list_products(engine: Engine) -> list[dict]:
    with engine.connect() as connection:
        return _products_json(connection)


def create_product(engine: Engine, product: ProductInput) -> dict:
    with engine.begin() as connection:
        row = connection.execute(insert(products).values(
            id=f"p-{uuid4().hex}", **product.as_record(),
        ).returning(products)).mappings().one()
    return _product_json(row)


def update_product(engine: Engine, product_id: str, product: ProductInput) -> dict:
    with engine.begin() as connection:
        row = connection.execute(update(products).where(
            products.c.id == product_id,
        ).values(**product.as_record()).returning(products)).mappings().one_or_none()
        if row is None:
            raise HTTPException(404, "Không tìm thấy sản phẩm.")
    return _product_json(row)


def _order_json(row: dict | RowMapping, lines: list[dict]) -> dict:
    return {
        "id": row["id"],
        "code": row["code"],
        "customer": {
            "fullName": row["full_name"],
            "phone": row["phone"],
            "email": row["email"],
            "address": row["address"],
        },
        "items": [
            {
                "productId": line["product_id"],
                "productName": line["product_name"],
                "grade": line["grade"],
                "price": line["price"],
                "quantity": line["quantity"],
            }
            for line in lines
        ],
        "subtotal": row["subtotal"],
        "shippingFee": row["shipping_fee"],
        "total": row["total"],
        "status": row["status"],
        "createdAt": row["created_at"],
    }


def list_orders(engine: Engine) -> list[dict]:
    with engine.connect() as connection:
        lines_by_order = defaultdict(list)
        for line in connection.execute(select(order_items).order_by(order_items.c.position)).mappings():
            lines_by_order[line["order_id"]].append(line)
        return [_order_json(row, lines_by_order[row["id"]]) for row in connection.execute(
            select(orders).order_by(orders.c.sequence.desc()),
        ).mappings()]


def _take_stock(connection: Connection, product_id: str, quantity: int) -> RowMapping:
    # This write both checks stock and captures the product data used by the order.
    changed = connection.execute(update(products).where(
        products.c.id == product_id,
        products.c.stock >= quantity,
    ).values(stock=products.c.stock - quantity).returning(products)).mappings().one_or_none()
    if changed is not None:
        return changed

    current = connection.execute(select(products.c.name, products.c.stock).where(
        products.c.id == product_id,
    )).one_or_none()
    if current is None:
        raise HTTPException(409, "Một sản phẩm trong giỏ hiện không còn bán.")
    raise HTTPException(409, f"{current.name} chỉ còn {current.stock} sản phẩm. Điều chỉnh giỏ hàng rồi thử lại.")


def place_order(engine: Engine, request: OrderInput) -> dict:
    quantities: dict[str, int] = {}
    for item in request.cart:
        quantity = quantities.get(item.product_id, 0) + item.quantity
        if quantity > MAX_SAFE_INTEGER:
            raise HTTPException(409, "Số lượng trong giỏ vượt giới hạn.")
        quantities[item.product_id] = quantity

    with engine.begin() as connection:
        # Check and deduct inside the same transaction as saving the order.
        lines = []
        for position, (product_id, quantity) in enumerate(quantities.items()):
            product = _take_stock(connection, product_id, quantity)
            lines.append({
                "position": position,
                "product_id": product_id,
                "product_name": product["name"],
                "grade": product["grade"],
                "price": product["price"],
                "quantity": quantity,
            })

        subtotal = sum(line["price"] * line["quantity"] for line in lines)
        shipping_fee = calculate_shipping_fee(subtotal)
        total = subtotal + shipping_fee
        if total > MAX_SAFE_INTEGER:
            raise HTTPException(422, "Tổng tiền vượt giới hạn. Điều chỉnh giỏ hàng rồi thử lại.")

        placed_at = datetime.now(UTC)
        order_id = uuid4().hex
        order = request.customer.model_dump() | {
            "id": order_id,
            "code": f"TO-{placed_at.year}-{order_id[:16].upper()}",
            "subtotal": subtotal,
            "shipping_fee": shipping_fee,
            "total": total,
            "status": "New",
            "created_at": placed_at.isoformat(),
        }
        connection.execute(insert(orders), order)
        connection.execute(insert(order_items), [line | {"order_id": order_id} for line in lines])
        return {"order": _order_json(order, lines), "products": _products_json(connection)}
