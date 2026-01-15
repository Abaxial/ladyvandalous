"""
Pydantic schemas for checkout flow.
"""
from pydantic import BaseModel, Field, validator
from typing import Optional
from datetime import datetime


class ShippingAddress(BaseModel):
    """Shipping address information"""
    full_name: str = Field(..., min_length=1, max_length=200, description="Recipient full name")
    address_line1: str = Field(..., min_length=1, max_length=200, description="Street address")
    address_line2: Optional[str] = Field(None, max_length=200, description="Apartment, suite, etc.")
    city: str = Field(..., min_length=1, max_length=100, description="City")
    state: str = Field(..., min_length=1, max_length=100, description="State/Province")
    postal_code: str = Field(..., min_length=1, max_length=20, description="Postal/ZIP code")
    country: str = Field(default="US", min_length=2, max_length=2, description="Two-letter country code")
    phone: Optional[str] = Field(None, max_length=20, description="Contact phone number")

    @validator('full_name', 'address_line1', 'city', 'state', 'postal_code')
    def strip_whitespace(cls, v):
        return v.strip() if v else v


class CreateOrderRequest(BaseModel):
    """Request to create an order from cart"""
    shipping_address: ShippingAddress
    payment_intent_id: str = Field(..., description="Stripe Payment Intent ID")
    session_id: Optional[str] = Field(None, description="Session ID for guest users")
    email: Optional[str] = Field(None, description="Email for order confirmation (required for guests)")

    @validator('email', always=True)
    def validate_guest_email(cls, v, values):
        # Email is required for guest checkout (when session_id is provided but no user is logged in)
        # Note: This validator runs for both logged-in users and guests
        # For guests, session_id will be present and email should be required
        session_id = values.get('session_id')
        if session_id and not v:
            raise ValueError('Email is required for guest checkout')
        return v


class OrderConfirmationResponse(BaseModel):
    """Response after successful order creation"""
    order_id: int
    order_number: str
    status: str
    total_amount: float
    shipping_address: dict
    items: list[dict]
    estimated_delivery_days: int = Field(default=5, description="Estimated delivery in days")
    created_at: datetime
    
    class Config:
        from_attributes = True


class CheckoutSessionResponse(BaseModel):
    """Response containing checkout session info"""
    cart_total: float
    item_count: int
    requires_shipping: bool = True
    estimated_tax: Optional[float] = None
