"""
Checkout router for handling order creation and confirmation.
"""
from fastapi import APIRouter, HTTPException, Depends, Request, status
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import Optional
from decimal import Decimal
import logging
import json
import stripe

from app.core.database import get_db
from app.schemas.checkout import (
    CreateOrderRequest,
    OrderConfirmationResponse,
    CheckoutSessionResponse,
)
from app.models.cart import Cart
from app.models.cart_item import CartItem
from app.models.order import Order, OrderStatus
from app.models.order_item import OrderItem
from app.models.product import Product
from app.services.stripe_service import StripeService

router = APIRouter(prefix="/checkout", tags=["Checkout"])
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


def get_cart_for_checkout(
    db: Session,
    user_id: Optional[int] = None,
    session_id: Optional[str] = None
) -> Cart:
    """Get cart for checkout, ensuring it exists and has items"""
    cart = None
    
    if user_id:
        cart = db.query(Cart).filter(Cart.user_id == user_id).first()
    elif session_id:
        cart = db.query(Cart).filter(Cart.session_id == session_id).first()
    
    if not cart:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart not found. Please add items to your cart first.",
        )
    
    if not cart.items or len(cart.items) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your cart is empty. Add some items before checking out!",
        )
    
    return cart


def calculate_cart_total(cart: Cart) -> Decimal:
    """Calculate the total amount for a cart"""
    total = Decimal("0.00")
    for item in cart.items:
        if item.product and item.product.price:
            item_total = Decimal(str(item.product.price)) * item.quantity
            total += item_total
    return total


@router.get("/session", response_model=CheckoutSessionResponse)
async def get_checkout_session(
    request: Request,
    db: Session = Depends(get_db),
):
    """
    Get checkout session information including cart total and item count.
    Used to initialize the checkout page.
    """
    user_id = get_user_from_token(request)
    session_id = request.cookies.get("cart_session")
    
    cart = get_cart_for_checkout(db, user_id=user_id, session_id=session_id)
    total = calculate_cart_total(cart)
    item_count = sum(item.quantity for item in cart.items)
    
    return {
        "cart_total": float(total),
        "item_count": item_count,
        "requires_shipping": True,
        "estimated_tax": None,  # Can be calculated based on shipping address
    }


@router.post("/create-order", response_model=OrderConfirmationResponse)
async def create_order(
    order_data: CreateOrderRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    """
    Create an order from cart after successful payment.
    
    This endpoint is called after Stripe confirms payment on the frontend.
    It verifies the payment, creates the order, and clears the cart.
    """
    user_id = get_user_from_token(request)
    
    # Get and validate cart
    cart = get_cart_for_checkout(
        db,
        user_id=user_id,
        session_id=order_data.session_id
    )
    
    # Verify payment intent with Stripe
    try:
        payment_intent = StripeService.get_payment_intent(order_data.payment_intent_id)
        
        if payment_intent["status"] != "succeeded":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Payment not completed. Status: {payment_intent['status']}",
            )
        
        # Verify the amount matches (prevent tampering)
        cart_total = calculate_cart_total(cart)
        expected_amount_cents = int(cart_total * 100)
        
        if payment_intent["amount"] != expected_amount_cents:
            logger.error(
                f"Payment amount mismatch. Expected: {expected_amount_cents}, "
                f"Got: {payment_intent['amount']}"
            )
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Payment amount does not match cart total.",
            )
    
    except stripe.error.StripeError as e:
        logger.error(f"Stripe error verifying payment: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to verify payment. Please contact support.",
        )
    
    # Check stock availability before creating order
    for item in cart.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if not product or product.stock_quantity < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Sorry, {product.name if product else 'item'} is out of stock.",
            )
    
    # Create the order
    shipping_address_dict = order_data.shipping_address.dict()
    order = Order(
        user_id=user_id,
        status=OrderStatus.PAID,
        total_amount=cart_total,
        stripe_payment_intent_id=order_data.payment_intent_id,
        shipping_address=json.dumps(shipping_address_dict),
    )
    db.add(order)
    db.flush()  # Get the order ID
    
    # Create order items and update stock
    order_items = []
    for cart_item in cart.items:
        product = db.query(Product).filter(Product.id == cart_item.product_id).first()
        
        order_item = OrderItem(
            order_id=order.id,
            product_id=cart_item.product_id,
            quantity=cart_item.quantity,
            unit_price=product.price,
        )
        db.add(order_item)
        order_items.append(order_item)
        
        # Update product stock
        product.stock_quantity -= cart_item.quantity
    
    # Clear the cart
    db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
    
    db.commit()
    db.refresh(order)
    
    # Format response
    items_response = []
    for order_item in order_items:
        product = db.query(Product).filter(Product.id == order_item.product_id).first()
        items_response.append({
            "id": order_item.id,
            "product_id": order_item.product_id,
            "product_name": product.name if product else "Unknown",
            "quantity": order_item.quantity,
            "unit_price": float(order_item.unit_price),
            "total": float(order_item.unit_price) * order_item.quantity,
        })
    
    # Send confirmation email (async task in production)
    customer_email = order_data.email if not user_id else None
    if customer_email or user_id:
        try:
            from app.services.email_service import send_order_confirmation_email
            if user_id:
                # Get user email from database
                from app.models.user import User
                user = db.query(User).filter(User.id == user_id).first()
                customer_email = user.email if user else None
            
            if customer_email:
                send_order_confirmation_email(
                    email=customer_email,
                    order_number=f"ORD-{order.id:06d}",
                    order_details={
                        "items": items_response,
                        "total": float(order.total_amount),
                        "shipping_address": shipping_address_dict,
                    }
                )
        except Exception as e:
            # Log error but don't fail the order
            logger.error(f"Failed to send confirmation email: {str(e)}")
    
    return OrderConfirmationResponse(
        order_id=order.id,
        order_number=f"ORD-{order.id:06d}",
        status=order.status.value,
        total_amount=float(order.total_amount),
        shipping_address=shipping_address_dict,
        items=items_response,
        estimated_delivery_days=5,
        created_at=order.created_at,
    )
