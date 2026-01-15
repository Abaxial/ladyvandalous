"""
Pydantic schemas for payment-related requests and responses.
"""
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from decimal import Decimal


class CreatePaymentIntentRequest(BaseModel):
    """Request to create a Payment Intent for cart checkout"""
    cart_id: Optional[int] = Field(None, description="Cart ID for logged-in users")
    session_id: Optional[str] = Field(None, description="Session ID for guest users")


class PaymentIntentResponse(BaseModel):
    """Response containing Payment Intent details"""
    client_secret: str = Field(..., description="Client secret for Stripe Elements")
    payment_intent_id: str = Field(..., description="Stripe Payment Intent ID")
    amount: int = Field(..., description="Amount in cents")
    currency: str = Field(default="usd", description="Three-letter ISO currency code")


class StripeConfigResponse(BaseModel):
    """Response containing Stripe publishable key for frontend"""
    publishable_key: str = Field(..., description="Stripe publishable key")


class WebhookEventResponse(BaseModel):
    """Response for webhook event processing"""
    received: bool = Field(default=True, description="Whether the webhook was received")
    event_type: str = Field(..., description="The type of Stripe event")
    processed: bool = Field(default=True, description="Whether the event was processed successfully")
