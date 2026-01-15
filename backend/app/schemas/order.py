from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from app.schemas.common import OrderStatusEnum


class OrderItemBase(BaseModel):
    product_id: int
    quantity: int


class OrderItemCreate(OrderItemBase):
    pass


class OrderItemResponse(OrderItemBase):
    id: int
    unit_price: float
    created_at: datetime

    class Config:
        from_attributes = True


class OrderBase(BaseModel):
    shipping_address: Optional[str] = None


class OrderCreate(OrderBase):
    pass


class OrderResponse(OrderBase):
    id: int
    user_id: Optional[int] = None
    status: OrderStatusEnum
    total_amount: float
    stripe_payment_intent_id: Optional[str] = None
    items: list[OrderItemResponse]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class OrderListResponse(BaseModel):
    id: int
    status: OrderStatusEnum
    total_amount: float
    item_count: int
    created_at: datetime

    class Config:
        from_attributes = True


class OrderCancelResponse(BaseModel):
    message: str
    status: OrderStatusEnum
    refund_amount: Optional[float] = None


class OrderStatusUpdate(BaseModel):
    status: OrderStatusEnum
    stripe_payment_intent_id: Optional[str] = None
