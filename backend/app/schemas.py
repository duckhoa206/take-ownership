from typing import Annotated, Literal, Self

from pydantic import BaseModel, ConfigDict, Field, model_validator

from .database import CATEGORY_SLUGS, IMAGE_URL_PREFIX, SEED_IMAGE_PATHS

MAX_SAFE_INTEGER = 2**53 - 1
RequiredText = Annotated[str, Field(min_length=1)]
PositiveInt = Annotated[int, Field(strict=True, ge=1, le=MAX_SAFE_INTEGER)]
Stock = Annotated[int, Field(strict=True, ge=0, le=MAX_SAFE_INTEGER)]
Battery = Annotated[int, Field(strict=True, ge=0, le=100)]
Phone = Annotated[str, Field(pattern=r"^0[0-9]{9}$")]
EMAIL_PART = r"[A-Za-z0-9!#$%&'*+/=?^_\x60{|}~-]+"
DOMAIN_LABEL = r"[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?"
Email = Annotated[str, Field(
    max_length=254,
    pattern=rf"^{EMAIL_PART}(?:\.{EMAIL_PART})*@{DOMAIN_LABEL}(?:\.{DOMAIN_LABEL})+$",
)]
OrderStatus = Literal["New", "Shipping", "Completed", "Cancelled"]


class RequestBody(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class ProductInput(RequestBody):
    name: RequiredText
    category: Literal["Laptop", "Điện thoại", "Máy tính bảng", "Phụ kiện"]
    grade: Literal["A", "B", "C", "Parts"]
    price: PositiveInt
    battery: Battery | None = None
    stock: Stock
    image: str = ""
    featured: bool = False
    description: str = ""

    @model_validator(mode="after")
    def validate_battery_and_image(self) -> Self:
        if self.category == "Phụ kiện" and self.battery is not None:
            raise ValueError("Phụ kiện không có thông tin pin.")
        if self.category != "Phụ kiện" and self.battery is None:
            raise ValueError("Nhập phần trăm pin từ 0 đến 100 cho thiết bị.")
        if self.image and (
            not self.image.startswith(IMAGE_URL_PREFIX)
            or self.image.removeprefix(IMAGE_URL_PREFIX) not in SEED_IMAGE_PATHS
        ):
            raise ValueError("Chọn một ảnh trong danh sách ảnh mẫu.")
        return self

    def as_record(self) -> dict:
        return self.model_dump() | {
            "category": CATEGORY_SLUGS[self.category],
            "image": self.image.removeprefix(IMAGE_URL_PREFIX),
        }


class CustomerInput(RequestBody):
    full_name: RequiredText = Field(alias="fullName")
    phone: Phone
    email: Email
    address: RequiredText


class CartItemInput(RequestBody):
    product_id: RequiredText = Field(alias="productId")
    quantity: PositiveInt


class OrderInput(RequestBody):
    cart: Annotated[list[CartItemInput], Field(min_length=1)]
    customer: CustomerInput


class OrderLookupInput(RequestBody):
    phone: RequiredText


class OrderStatusInput(RequestBody):
    status: OrderStatus


ChatMessage = Annotated[str, Field(min_length=1, max_length=500)]


class ChatTurn(RequestBody):
    question: ChatMessage
    reply: Annotated[str, Field(min_length=1, max_length=3000)]


class ChatInput(RequestBody):
    message: ChatMessage
    history: Annotated[list[ChatTurn], Field(max_length=4)] = Field(default_factory=list)
