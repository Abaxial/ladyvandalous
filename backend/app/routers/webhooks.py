"""
Stripe webhook router for processing payment events.
Handles payment_intent.succeeded and payment_intent.payment_failed events
with cryptographic signature verification for security.
"""
from fastapi import APIRouter, HTTPException, Request, status, Depends
from sqlalchemy.orm import Session
import stripe
import logging

from app.core.database import get_db
from app.core.config import settings
from app.services.stripe_service import StripeService
from app.schemas.payment import WebhookEventResponse
from app.models.order import Order, OrderStatus

router = APIRouter(prefix="/webhooks", tags=["Webhooks"])
logger = logging.getLogger(__name__)


@router.post("/stripe", response_model=WebhookEventResponse)
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    """
    Handle Stripe webhook events with signature verification.
    
    This endpoint processes payment lifecycle events from Stripe,
    maintaining eventual consistency between Stripe and our database.
    
    Security:
    - Verifies webhook signature using STRIPE_WEBHOOK_SECRET
    - Rejects requests with invalid or missing signatures
    - Logs rejected requests as potential security events
    """
    # Get raw request body for signature verification
    payload = await request.body()
    sig_header = request.headers.get("Stripe-Signature")
    
    if not sig_header:
        logger.warning("Webhook received without Stripe-Signature header")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing Stripe-Signature header",
        )
    
    if not settings.STRIPE_WEBHOOK_SECRET:
        logger.error("STRIPE_WEBHOOK_SECRET not configured")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Webhook secret not configured",
        )
    
    # Verify webhook signature
    try:
        event = StripeService.verify_webhook_signature(
            payload=payload,
            signature=sig_header,
            webhook_secret=settings.STRIPE_WEBHOOK_SECRET,
        )
    except stripe.error.SignatureVerificationError as e:
        logger.warning(f"Webhook signature verification failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid signature",
        )
    except Exception as e:
        logger.error(f"Unexpected error verifying webhook: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Webhook verification failed",
        )
    
    # Process the event
    event_type = event["type"]
    logger.info(f"Processing webhook event: {event_type}")
    
    # Handle payment_intent.succeeded
    if event_type == "payment_intent.succeeded":
        payment_intent = event["data"]["object"]
        payment_intent_id = payment_intent["id"]
        
        try:
            # Find the order by Payment Intent ID
            order = db.query(Order).filter(
                Order.stripe_payment_intent_id == payment_intent_id
            ).first()
            
            if order:
                # Update order status to paid
                order.status = OrderStatus.PAID
                db.commit()
                logger.info(f"Order {order.id} marked as PAID (Payment Intent: {payment_intent_id})")
            else:
                # Order might not exist yet if webhook arrives before order creation
                logger.warning(f"Order not found for Payment Intent {payment_intent_id}")
        except Exception as e:
            logger.error(f"Error updating order for Payment Intent {payment_intent_id}: {str(e)}")
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update order status"
            )
    
    # Handle payment_intent.payment_failed
    elif event_type == "payment_intent.payment_failed":
        payment_intent = event["data"]["object"]
        payment_intent_id = payment_intent["id"]
        failure_message = payment_intent.get("last_payment_error", {}).get("message", "Unknown error")
        
        try:
            # Find the order by Payment Intent ID
            order = db.query(Order).filter(
                Order.stripe_payment_intent_id == payment_intent_id
            ).first()
            
            if order:
                # Update order status to payment_failed
                # Note: We're using CANCELLED status as PAYMENT_FAILED isn't in the enum
                # In a real implementation, you might want to add a PAYMENT_FAILED status
                order.status = OrderStatus.CANCELLED
                db.commit()
                logger.warning(
                    f"Order {order.id} payment failed (Payment Intent: {payment_intent_id}). "
                    f"Reason: {failure_message}"
                )
            else:
                logger.warning(f"Order not found for failed Payment Intent {payment_intent_id}")
        except Exception as e:
            logger.error(f"Error updating order for failed Payment Intent {payment_intent_id}: {str(e)}")
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update order status"
            )
    
    else:
        # Log other event types but don't process them
        logger.info(f"Unhandled webhook event type: {event_type}")
    
    return {
        "received": True,
        "event_type": event_type,
        "processed": True,
    }
