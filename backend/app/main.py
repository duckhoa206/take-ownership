from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from . import shop
from .database import SEED_IMAGES, initialize_database, make_engine
from .schemas import OrderInput, ProductInput


def create_app(database_path: str | Path | None = None) -> FastAPI:
    engine = make_engine(database_path)

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        try:
            initialize_database(engine)
            yield
        finally:
            engine.dispose()

    app = FastAPI(title="Take Ownership API", lifespan=lifespan)
    app.mount("/seed/images", StaticFiles(directory=SEED_IMAGES), name="seed-images")

    @app.get("/api/products")
    def list_products() -> list[dict]:
        return shop.list_products(engine)

    @app.post("/api/products", status_code=201)
    def create_product(product: ProductInput) -> dict:
        return shop.create_product(engine, product)

    @app.put("/api/products/{product_id}")
    def update_product(product_id: str, product: ProductInput) -> dict:
        return shop.update_product(engine, product_id, product)

    @app.get("/api/orders")
    def list_orders() -> list[dict]:
        return shop.list_orders(engine)

    @app.post("/api/orders", status_code=201)
    def place_order(request: OrderInput) -> dict:
        return shop.place_order(engine, request)

    return app


app = create_app()
