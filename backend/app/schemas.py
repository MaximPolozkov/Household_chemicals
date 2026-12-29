from typing import Literal

from pydantic import BaseModel, Field


class OrderItemInput(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(ge=1, le=999)


class OrderCreateRequest(BaseModel):
    request_id: str = Field(min_length=1, max_length=120)
    mode: Literal["retail", "wholesale"] = "retail"
    items: list[OrderItemInput] = Field(min_length=1, max_length=30)
    city: str = Field(max_length=200)
    address: str = Field(default="", max_length=500)
    customer_name: str = Field(default="", max_length=200)
    full_name: str = Field(default="", max_length=200)
    cdek_address: str = Field(default="", max_length=500)
    phone: str = Field(max_length=40)


class AdminLoginRequest(BaseModel):
    login: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=1, max_length=200)


class OrderUpdateRequest(BaseModel):
    status: Literal["new", "contacted", "completed"]


class ProductCreateRequest(BaseModel):
    series_id: int | None = Field(default=None, gt=0)
    new_series_title: str | None = Field(default=None, max_length=160)
    name: str = Field(min_length=2, max_length=240)
    volume: str = Field(min_length=1, max_length=80)
    per_box: int = Field(ge=1, le=1000)
    price: int = Field(ge=1)
    wholesale_price: int | None = Field(default=None, ge=1)
    image_url: str = Field(min_length=1, max_length=500)
