from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from app.schemas.product import ProductListResponse


class CartItemBase(BaseModel):
    product_id: int
    quantity: int = 1


class CartItemCreate(CartItemBase):
    pass


class CartItemUpdate(BaseModel):
    quantity: int


class CartItemResponse(CartItemBase):
    id: int
    product: ProductListResponse
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CartResponse(BaseModel):
    id: int
    items: list[CartItemResponse]
    total_items: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class AddToCartResponse(BaseModel):
    message: str
    cart_item: CartItemResponse


class CartMergeResponse(BaseModel):
    message: str
    added_items: int
    merged: bool
