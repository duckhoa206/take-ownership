import json
import os
from pathlib import Path

from sqlalchemy import (
    Boolean, Column, ForeignKey, Integer, MetaData, String, Table, Text, URL,
    create_engine, delete, insert,
)
from sqlalchemy.dialects.sqlite import insert as sqlite_insert
from sqlalchemy.engine import Connection, Engine
from sqlalchemy.schema import CreateTable

ROOT = Path(__file__).resolve().parents[2]
SEED_IMAGES = ROOT / "seed" / "images"
IMAGE_URL_PREFIX = "/seed/"
SEED = json.loads((ROOT / "seed" / "seed-products.json").read_text(encoding="utf-8"))
CATEGORY_LABELS = {category["slug"]: category["name"] for category in SEED["categories"]}
CATEGORY_SLUGS = {label: slug for slug, label in CATEGORY_LABELS.items()}
SEED_IMAGE_PATHS = {product["image"] for product in SEED["products"]}
FEATURED_IDS = {"d01", "d02", "d04", "d07"}

metadata = MetaData()
catalog_state = Table("catalog_state", metadata, Column("key", String, primary_key=True))

products = Table(
    "products", metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False),
    Column("image", String, nullable=False),
    Column("featured", Boolean, nullable=False),
    Column("description", Text, nullable=False),
)

deleted_products = Table(
    "deleted_products", metadata,
    Column("product_id", ForeignKey("products.id"), primary_key=True),
)

orders = Table(
    "orders", metadata,
    Column("sequence", Integer, primary_key=True),
    Column("id", String, nullable=False, unique=True),
    Column("code", String, nullable=False, unique=True),
    Column("full_name", String, nullable=False),
    Column("phone", String, nullable=False),
    Column("email", String, nullable=False),
    Column("address", String, nullable=False),
    Column("subtotal", Integer, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String, nullable=False),
    Column("created_at", String, nullable=False),
)

order_items = Table(
    "order_items", metadata,
    Column("order_id", ForeignKey("orders.id"), primary_key=True),
    Column("position", Integer, primary_key=True),
    Column("product_id", ForeignKey("products.id"), nullable=False),
    Column("product_name", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("price", Integer, nullable=False),
    Column("quantity", Integer, nullable=False),
)


def make_engine(database_path: str | Path | None = None) -> Engine:
    if database_path is None:
        database_path = os.environ.get("TAKE_OWNERSHIP_DB", ROOT / "take-ownership.sqlite")
    path = Path(database_path).expanduser().resolve()
    path.parent.mkdir(parents=True, exist_ok=True)
    return create_engine(
        URL.create("sqlite", database=str(path)),
        connect_args={"autocommit": False, "timeout": 15},
    )


def _create_tables(connection: Connection) -> None:
    for table in metadata.sorted_tables:
        connection.execute(CreateTable(table, if_not_exists=True))


def _mark_seeded(connection: Connection) -> bool:
    marker = (
        sqlite_insert(catalog_state).values(key="seeded")
        .on_conflict_do_nothing().returning(catalog_state.c.key)
    )
    return connection.execute(marker).scalar_one_or_none() is not None


def _insert_seed(connection: Connection) -> None:
    connection.execute(insert(products), [
        {**product, "featured": product["id"] in FEATURED_IDS}
        for product in SEED["products"]
    ])


def initialize_database(engine: Engine) -> None:
    with engine.begin() as connection:
        _create_tables(connection)
        # Commit the marker and products together so startup can be retried.
        if _mark_seeded(connection):
            _insert_seed(connection)


def reset_database(engine: Engine) -> None:
    with engine.begin() as connection:
        _create_tables(connection)
        connection.execute(delete(order_items))
        connection.execute(delete(orders))
        connection.execute(delete(deleted_products))
        connection.execute(delete(products))
        _insert_seed(connection)
        _mark_seeded(connection)
