from contextlib import asynccontextmanager
import os
from pathlib import Path
from secrets import compare_digest
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Response
from fastapi.responses import FileResponse
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from fastapi.staticfiles import StaticFiles
from sqlalchemy.engine import Engine

from . import assistant, shop
from .database import ROOT, SEED_IMAGES, initialize_database, make_engine
from .schemas import ChatInput, OrderInput, OrderLookupInput, OrderStatusInput, ProductInput


def create_app(
    database_path: str | Path | None = None,
    *,
    hosted_engine: Engine | None = None,
    preview: bool = False,
) -> FastAPI:
    engine = hosted_engine if hosted_engine is not None else make_engine(database_path)
    hosted = hosted_engine is not None
    admin_password = os.getenv("TAKE_OWNERSHIP_ADMIN_PASSWORD", "") if hosted else ""
    admin_enabled = not preview and (not hosted or bool(admin_password))
    auth = HTTPBasic(auto_error=False, realm="Take Ownership")

    def require_checkout() -> None:
        if preview:
            raise HTTPException(403, "Đặt hàng và tra cứu chỉ khả dụng khi cửa hàng kết nối cơ sở dữ liệu.")

    def require_admin(response: Response, credentials: Annotated[HTTPBasicCredentials | None, Depends(auth)]) -> None:
        if not admin_enabled:
            raise HTTPException(403, "Quản trị chưa được bật trên bản này.")
        if not hosted:
            return
        if credentials is None or credentials.username != "admin" or not compare_digest(
            credentials.password.encode(), admin_password.encode(),
        ):
            raise HTTPException(401, "Cần đăng nhập quản trị.", headers={"WWW-Authenticate": 'Basic realm="Take Ownership"'})
        response.headers["Cache-Control"] = "no-store"

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        try:
            initialize_database(engine)
            yield
        finally:
            engine.dispose()

    app = FastAPI(title="Take Ownership API", lifespan=lifespan)
    app.mount("/seed/images", StaticFiles(directory=SEED_IMAGES), name="seed-images")

    @app.get("/api/store-config")
    def store_config() -> dict[str, bool]:
        return {"checkoutEnabled": not preview, "adminEnabled": admin_enabled, "adminLoginRequired": hosted}

    @app.get("/api/products")
    def list_products() -> list[dict]:
        return shop.list_products(engine)

    @app.post("/api/chat")
    def ask_assistant(request: ChatInput) -> dict[str, str]:
        return assistant.answer(request.message, shop.list_products(engine), request.history, checkout_enabled=not preview)

    @app.post("/api/products", status_code=201, dependencies=[Depends(require_admin)])
    def create_product(product: ProductInput) -> dict:
        return shop.create_product(engine, product)

    @app.put("/api/products/{product_id}", dependencies=[Depends(require_admin)])
    def update_product(product_id: str, product: ProductInput) -> dict:
        return shop.update_product(engine, product_id, product)

    @app.delete("/api/products/{product_id}", status_code=204, dependencies=[Depends(require_admin)])
    def delete_product(product_id: str) -> Response:
        shop.delete_product(engine, product_id)
        return Response(status_code=204)

    @app.get("/api/orders", dependencies=[Depends(require_admin)])
    def list_orders() -> list[dict]:
        return shop.list_orders(engine)

    @app.post("/api/orders", status_code=201, dependencies=[Depends(require_checkout)])
    def place_order(request: OrderInput) -> dict:
        return shop.place_order(engine, request)

    @app.post("/api/orders/lookup", dependencies=[Depends(require_checkout)])
    def lookup_orders(request: OrderLookupInput) -> list[dict]:
        return shop.lookup_orders(engine, request.phone)

    @app.patch("/api/orders/{order_id}/status", dependencies=[Depends(require_admin)])
    def update_order_status(order_id: str, request: OrderStatusInput) -> dict:
        return shop.update_order_status(engine, order_id, request.status)

    if hosted and admin_enabled:
        @app.get("/quan-tri", include_in_schema=False, dependencies=[Depends(require_admin)])
        def admin_page() -> FileResponse:
            return FileResponse(ROOT / "frontend/dist/index.html", headers={"Cache-Control": "no-store"})

    return app


app = create_app()
