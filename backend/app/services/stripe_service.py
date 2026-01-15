"""
Stripe payment service for handling Payment Intents and webhook processing.
All sensitive payment data is handled exclusively by Stripe to maintain PCI compliance.
"""
import stripe
import logging
from typing import Dict, Any, Optional
from decimal import Decimal

from app.core.config import settings

# Initialize Stripe with the secret key
stripe.api_key = settings.STRIPE_SECRET_KEY

logger = logging.getLogger(__name__)


class StripeService:
    """Service for interacting with the Stripe API"""
    
    @staticmethod
    def create_payment_intent(
        amount: Decimal,
        currency: str = "usd",
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Create a Stripe Payment Intent for checkout.
        
        Args:
            amount: The amount in the currency's smallest unit (e.g., cents for USD)
            currency: Three-letter ISO currency code (default: usd)
            metadata: Optional metadata to attach to the Payment Intent
            
        Returns:
            Dictionary containing payment intent data including client_secret
        """
        try:
            # Convert Decimal to integer cents (Stripe expects smallest currency unit)
            amount_cents = int(amount * 100)
            
            payment_intent = stripe.PaymentIntent.create(
                amount=amount_cents,
                currency=currency,
                metadata=metadata or {},
                automatic_payment_methods={"enabled": True},
            )
            
            logger.info(f"Created Payment Intent: {payment_intent.id}")
            
            return {
                "id": payment_intent.id,
                "client_secret": payment_intent.client_secret,
                "amount": payment_intent.amount,
                "currency": payment_intent.currency,
                "status": payment_intent.status,
            }
            
        except stripe.error.StripeError as e:
            logger.error(f"Stripe error creating Payment Intent: {str(e)}")
            raise
        except Exception as e:
            logger.error(f"Unexpected error creating Payment Intent: {str(e)}")
            raise
    
    @staticmethod
    def verify_webhook_signature(
        payload: bytes,
        signature: str,
        webhook_secret: str
    ) -> stripe.Event:
        """
        Verify the cryptographic signature of a Stripe webhook.
        
        Args:
            payload: The raw request body bytes
            signature: The Stripe-Signature header value
            webhook_secret: The webhook signing secret from Stripe
            
        Returns:
            The verified Stripe Event object
            
        Raises:
            stripe.error.SignatureVerificationError: If signature is invalid
        """
        try:
            event = stripe.Webhook.construct_event(
                payload, signature, webhook_secret
            )
            # Handle both Event objects and dicts (for testing)
            event_type = event.get("type") if isinstance(event, dict) else event.type
            logger.info(f"Verified webhook event: {event_type}")
            return event
            
        except stripe.error.SignatureVerificationError as e:
            logger.warning(f"Webhook signature verification failed: {str(e)}")
            raise
        except Exception as e:
            logger.error(f"Unexpected error verifying webhook: {str(e)}")
            raise
    
    @staticmethod
    def get_payment_intent(payment_intent_id: str) -> Dict[str, Any]:
        """
        Retrieve a Payment Intent by ID.
        
        Args:
            payment_intent_id: The Stripe Payment Intent ID
            
        Returns:
            Dictionary containing payment intent data
        """
        try:
            payment_intent = stripe.PaymentIntent.retrieve(payment_intent_id)
            
            return {
                "id": payment_intent.id,
                "amount": payment_intent.amount,
                "currency": payment_intent.currency,
                "status": payment_intent.status,
                "metadata": payment_intent.metadata,
            }
            
        except stripe.error.StripeError as e:
            logger.error(f"Stripe error retrieving Payment Intent: {str(e)}")
            raise
        except Exception as e:
            logger.error(f"Unexpected error retrieving Payment Intent: {str(e)}")
            raise
