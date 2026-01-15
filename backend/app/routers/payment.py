"""
Payment router for Stripe integration.
Handles Payment Intent creation and provides Stripe configuration.
"""
from fastapi import APIRouter, HTTPException, Depends, Request, status
from sqlalchemy.orm import Session
from typing import Optional
from decimal import Decimal
import logging

from app.core.database import get_db
from app.core.config import settings
from app.schemas.payment import (
    CreatePaymentIntentRequest,
    PaymentIntentResponse,
    StripeConfigResponse,
)
from app.services.stripe_service import StripeService
from app.models.cart import Cart
from app.models.cart_item import CartItem

router = APIRouter(prefix="/payments", tags=["Payments"])
logger = logging.getLogger(__name__)


def get_user_from_token(request: Request) -> Optional[int]:
    """Extract user ID from access token cookie"""
    auth_token = request.cookies.get("access_token")
    if auth_token:
        from app.core.security import decode_token, verify_token_type
        payload = decode_token(auth_token)
        if payload and verify_token_type(payload, "access"):
            return payload.get("sub")
    return None


def calculate_cart_total(cart: Cart) -> Decimal:
    """
    Calculate the total amount for a cart server-side.
    Never trust client-provided amounts for security.
    """
    total = Decimal("0.00")
    for item in cart.items:
        if item.product and item.product.price:
            item_total = Decimal(str(item.product.price)) * item.quantity
            total += item_total
    return total


@router.get("/config", response_model=StripeConfigResponse)
async def get_stripe_config():
    """
    Get Stripe publishable key for frontend initialization.
    The secret key is never exposed to the client.
    """
    if not settings.STRIPE_PUBLISHABLE_KEY:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Stripe publishable key not configured",
        )
    
    return {"publishable_key": settings.STRIPE_PUBLISHABLE_KEY}


@router.post("/create-payment-intent", response_model=PaymentIntentResponse)
async def create_payment_intent(
    request_data: CreatePaymentIntentRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    """
    Create a Stripe Payment Intent for cart checkout.
    
    The amount is calculated server-side from cart contents to prevent
    client manipulation. Client-provided amounts are NEVER trusted.
    
    Supports both authenticated users (cart_id) and guest users (session_id).
    """
    user_id = get_user_from_token(request)
    
    # Find the cart based on user authentication state
    cart = None
    if user_id:
        cart = db.query(Cart).filter(Cart.user_id == user_id).first()
    elif request_data.session_id:
        cart = db.query(Cart).filter(Cart.session_id == request_data.session_id).first()
    
    if not cart:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart not found. Please add items to your cart first.",
        )
    
    # Ensure cart has items
    if not cart.items or len(cart.items) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your cart is empty. Add some items before checking out!",
        )
    
    # Calculate total amount SERVER-SIDE (critical for security)
    total_amount = calculate_cart_total(cart)
    
    if total_amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cart total must be greater than zero.",
        )
    
    # Prepare metadata for reconciliation
    metadata = {
        "cart_id": str(cart.id),
        "user_id": str(user_id) if user_id else "guest",
        "session_id": cart.session_id or "",
    }
    
    try:
        # Create Payment Intent via Stripe
        payment_intent = StripeService.create_payment_intent(
            amount=total_amount,
            currency="usd",
            metadata=metadata,
        )
        
        logger.info(
            f"Created Payment Intent {payment_intent['id']} "
            f"for cart {cart.id}, amount: ${total_amount}"
        )
        
        return {
            "client_secret": payment_intent["client_secret"],
            "payment_intent_id": payment_intent["id"],
            "amount": payment_intent["amount"],
            "currency": payment_intent["currency"],
        }
        
    except Exception as e:
        logger.error(f"Error creating Payment Intent: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create payment. Please try again later.",
        )
