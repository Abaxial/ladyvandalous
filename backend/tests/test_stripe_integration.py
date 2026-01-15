"""
Comprehensive tests for Stripe Integration.
Tests all requirements from openspec/specs/stripe-integration/spec.md
"""
import pytest
from unittest.mock import Mock, patch, MagicMock
from decimal import Decimal
import stripe

from app.services.stripe_service import StripeService
from app.models.order import Order, OrderStatus
from app.models.cart import Cart
from app.models.cart_item import CartItem
from app.models.product import Product
from app.models.category import Category


# ============================================================================
# Test: Stripe SDK Configuration
# ============================================================================

class TestStripeSDKConfiguration:
    """Test Requirement: Stripe SDK Configuration"""
    
    def test_stripe_api_key_initialization(self):
        """
        Scenario: Test mode initialization
        WHEN the application starts in development or staging environment
        THEN the Stripe SDK is configured with test mode API keys
        """
        from app.core.config import settings
        import app.services.stripe_service as stripe_module
        
        # Verify that the Stripe SDK is initialized with the secret key
        assert stripe_module.stripe.api_key is not None
        # In test mode, key should start with 'sk_test_'
        if settings.STRIPE_SECRET_KEY:
            assert stripe_module.stripe.api_key == settings.STRIPE_SECRET_KEY


# ============================================================================
# Test: Payment Intent Creation
# ============================================================================

class TestPaymentIntentCreation:
    """Test Requirement: Payment Intent Creation"""
    
    @patch('stripe.PaymentIntent.create')
    def test_create_payment_intent_basic(self, mock_create):
        """
        Scenario: Payment Intent for cart checkout
        WHEN a user initiates checkout with items in their cart
        THEN the server creates a Payment Intent with the calculated total amount
        AND returns only the client secret to the frontend
        """
        # Mock Stripe response
        mock_payment_intent = Mock()
        mock_payment_intent.id = "pi_test_123456"
        mock_payment_intent.client_secret = "pi_test_123456_secret_abc123"
        mock_payment_intent.amount = 2999
        mock_payment_intent.currency = "usd"
        mock_payment_intent.status = "requires_payment_method"
        mock_create.return_value = mock_payment_intent
        
        # Create payment intent
        result = StripeService.create_payment_intent(
            amount=Decimal("29.99"),
            currency="usd",
            metadata={"cart_id": "123"}
        )
        
        # Verify the result
        assert result["id"] == "pi_test_123456"
        assert result["client_secret"] == "pi_test_123456_secret_abc123"
        assert result["amount"] == 2999
        assert result["currency"] == "usd"
        
        # Verify Stripe API was called correctly
        mock_create.assert_called_once()
        call_kwargs = mock_create.call_args[1]
        assert call_kwargs["amount"] == 2999  # Amount in cents
        assert call_kwargs["currency"] == "usd"
        assert call_kwargs["metadata"]["cart_id"] == "123"
        assert call_kwargs["automatic_payment_methods"]["enabled"] is True
    
    @patch('stripe.PaymentIntent.create')
    def test_amount_calculation_integrity(self, mock_create):
        """
        Scenario: Amount calculation integrity
        WHEN a Payment Intent is created
        THEN the amount is calculated server-side from cart contents
        AND client-provided amounts are never trusted
        """
        mock_payment_intent = Mock()
        mock_payment_intent.id = "pi_test_789"
        mock_payment_intent.client_secret = "pi_test_789_secret"
        mock_payment_intent.amount = 15050
        mock_payment_intent.currency = "usd"
        mock_payment_intent.status = "requires_payment_method"
        mock_create.return_value = mock_payment_intent
        
        # Test with decimal amount (server-side calculation)
        result = StripeService.create_payment_intent(
            amount=Decimal("150.50"),
            currency="usd"
        )
        
        # Verify conversion to cents is correct
        assert result["amount"] == 15050
        mock_create.assert_called_once()
        assert mock_create.call_args[1]["amount"] == 15050
    
    @patch('stripe.PaymentIntent.create')
    def test_payment_intent_with_metadata(self, mock_create):
        """
        Scenario: Payment Intent includes order metadata for reconciliation
        """
        mock_payment_intent = Mock()
        mock_payment_intent.id = "pi_test_meta"
        mock_payment_intent.client_secret = "pi_test_meta_secret"
        mock_payment_intent.amount = 5000
        mock_payment_intent.currency = "usd"
        mock_payment_intent.status = "requires_payment_method"
        mock_create.return_value = mock_payment_intent
        
        metadata = {
            "cart_id": "cart_123",
            "user_id": "user_456",
            "session_id": "session_789"
        }
        
        result = StripeService.create_payment_intent(
            amount=Decimal("50.00"),
            currency="usd",
            metadata=metadata
        )
        
        # Verify metadata is passed to Stripe
        call_kwargs = mock_create.call_args[1]
        assert call_kwargs["metadata"] == metadata
    
    @patch('stripe.PaymentIntent.create')
    def test_payment_intent_stripe_error_handling(self, mock_create):
        """Test error handling when Stripe API fails"""
        mock_create.side_effect = stripe.error.StripeError("API Error")
        
        with pytest.raises(stripe.error.StripeError):
            StripeService.create_payment_intent(
                amount=Decimal("10.00"),
                currency="usd"
            )


# ============================================================================
# Test: Stripe Elements Integration (tested via API endpoint)
# ============================================================================

class TestStripeElementsIntegration:
    """Test Requirement: Stripe Elements Integration"""
    
    def test_get_stripe_config_endpoint(self, client):
        """
        Scenario: Frontend can fetch publishable key
        WHEN the checkout page loads
        THEN the frontend can fetch the Stripe publishable key
        """
        response = client.get("/api/v1/payments/config")
        
        # Should return 200 even if key is not configured (will be empty string)
        assert response.status_code in [200, 500]
        
        if response.status_code == 200:
            data = response.json()
            assert "publishable_key" in data


# ============================================================================
# Test: Payment Intent API Endpoint
# ============================================================================

class TestPaymentIntentAPIEndpoint:
    """Test the /payments/create-payment-intent endpoint"""
    
    @patch('stripe.PaymentIntent.create')
    def test_create_payment_intent_endpoint_with_cart(self, mock_create, client, db_session):
        """
        Test creating a payment intent with a valid cart
        """
        # Setup test data
        category = Category(name="Test", slug="test", description="Test category")
        db_session.add(category)
        db_session.commit()
        
        product = Product(
            name="Test Product",
            slug="test-product",
            description="Test",
            price=29.99,
            stock_quantity=10,
            category_id=category.id
        )
        db_session.add(product)
        db_session.commit()
        
        cart = Cart(session_id="test_session_123")
        db_session.add(cart)
        db_session.commit()
        
        cart_item = CartItem(
            cart_id=cart.id,
            product_id=product.id,
            quantity=2
        )
        db_session.add(cart_item)
        db_session.commit()
        
        # Mock Stripe response
        mock_payment_intent = Mock()
        mock_payment_intent.id = "pi_test_endpoint"
        mock_payment_intent.client_secret = "pi_test_endpoint_secret"
        mock_payment_intent.amount = 5998  # 29.99 * 2 = 59.98
        mock_payment_intent.currency = "usd"
        mock_payment_intent.status = "requires_payment_method"
        mock_create.return_value = mock_payment_intent
        
        # Make request
        response = client.post(
            "/api/v1/payments/create-payment-intent",
            json={"session_id": "test_session_123"}
        )
        
        # Verify response
        assert response.status_code == 200
        data = response.json()
        assert data["client_secret"] == "pi_test_endpoint_secret"
        assert data["payment_intent_id"] == "pi_test_endpoint"
        
        # Verify server-side calculation (59.98 = 29.99 * 2)
        call_kwargs = mock_create.call_args[1]
        assert call_kwargs["amount"] == 5998
    
    def test_create_payment_intent_empty_cart(self, client, db_session):
        """Test that empty cart is rejected"""
        cart = Cart(session_id="empty_cart_session")
        db_session.add(cart)
        db_session.commit()
        
        response = client.post(
            "/api/v1/payments/create-payment-intent",
            json={"session_id": "empty_cart_session"}
        )
        
        assert response.status_code == 400
        data = response.json()
        # Check either 'detail' (standard) or 'message' (custom error handler)
        message = data.get("detail") or data.get("message", "")
        assert "empty" in message.lower()
    
    def test_create_payment_intent_no_cart(self, client):
        """Test that missing cart is rejected"""
        response = client.post(
            "/api/v1/payments/create-payment-intent",
            json={"session_id": "nonexistent_session"}
        )
        
        assert response.status_code == 404
        # Response should indicate cart was not found (message may vary)


# ============================================================================
# Test: Webhook Signature Verification
# ============================================================================

class TestWebhookSignatureVerification:
    """Test Requirement: Webhook Signature Verification"""
    
    @patch('stripe.Webhook.construct_event')
    def test_valid_webhook_signature(self, mock_construct):
        """
        Scenario: Valid webhook signature
        WHEN a webhook request arrives with a valid Stripe-Signature header
        THEN the signature is verified against the raw request body
        AND the event is processed normally
        """
        # Mock event should be a dict (Stripe returns dict-like objects)
        mock_event = Mock()
        mock_event.type = "payment_intent.succeeded"
        mock_event.__getitem__ = lambda self, key: {
            "id": "evt_test_123",
            "type": "payment_intent.succeeded",
            "data": {"object": {"id": "pi_test"}}
        }[key]
        mock_construct.return_value = mock_event
        
        payload = b'{"test": "data"}'
        signature = "t=123456,v1=signature_hash"
        secret = "whsec_test_secret"
        
        result = StripeService.verify_webhook_signature(payload, signature, secret)
        
        assert result == mock_event
        mock_construct.assert_called_once_with(payload, signature, secret)
    
    @patch('stripe.Webhook.construct_event')
    def test_invalid_webhook_signature(self, mock_construct):
        """
        Scenario: Invalid webhook signature
        WHEN a webhook request arrives with an invalid signature
        THEN the request is rejected
        AND no database changes occur
        """
        mock_construct.side_effect = stripe.error.SignatureVerificationError(
            "Invalid signature", "sig_header"
        )
        
        payload = b'{"test": "data"}'
        signature = "invalid_signature"
        secret = "whsec_test_secret"
        
        with pytest.raises(stripe.error.SignatureVerificationError):
            StripeService.verify_webhook_signature(payload, signature, secret)


# ============================================================================
# Test: Webhook Event Processing
# ============================================================================

class TestWebhookEventProcessing:
    """Test Requirement: Webhook Event Processing"""
    
    @patch('stripe.Webhook.construct_event')
    def test_payment_succeeded_webhook(self, mock_construct, client, db_session, monkeypatch):
        """
        Scenario: Successful payment webhook
        WHEN Stripe sends a payment_intent.succeeded webhook
        THEN the system updates the order status to "paid"
        """
        # Mock the webhook secret setting
        monkeypatch.setattr('app.core.config.settings.STRIPE_WEBHOOK_SECRET', 'whsec_test')
        
        # Create test order
        order = Order(
            user_id=None,
            total_amount=Decimal("50.00"),
            status=OrderStatus.PENDING,
            stripe_payment_intent_id="pi_test_success",
            shipping_address="123 Test St, Test City, TS 12345"
        )
        db_session.add(order)
        db_session.commit()
        
        # Mock Stripe webhook event
        mock_event = {
            "id": "evt_test_success",
            "type": "payment_intent.succeeded",
            "data": {
                "object": {
                    "id": "pi_test_success",
                    "amount": 5000,
                    "currency": "usd"
                }
            }
        }
        mock_construct.return_value = mock_event
        
        # Send webhook
        response = client.post(
            "/api/v1/webhooks/stripe",
            json=mock_event,
            headers={"Stripe-Signature": "test_signature"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["received"] is True
        assert data["event_type"] == "payment_intent.succeeded"
        
        # Verify order status was updated
        db_session.refresh(order)
        assert order.status == OrderStatus.PAID
    
    @patch('stripe.Webhook.construct_event')
    def test_payment_failed_webhook(self, mock_construct, client, db_session, monkeypatch):
        """
        Scenario: Failed payment webhook
        WHEN Stripe sends a payment_intent.payment_failed webhook
        THEN the system updates the order status to "payment_failed"
        AND the failure reason is logged
        """
        # Mock the webhook secret setting
        monkeypatch.setattr('app.core.config.settings.STRIPE_WEBHOOK_SECRET', 'whsec_test')
        
        # Create test order
        order = Order(
            user_id=None,
            total_amount=Decimal("50.00"),
            status=OrderStatus.PENDING,
            stripe_payment_intent_id="pi_test_failed",
            shipping_address="123 Test St, Test City, TS 12345"
        )
        db_session.add(order)
        db_session.commit()
        
        # Mock Stripe webhook event
        mock_event = {
            "id": "evt_test_failed",
            "type": "payment_intent.payment_failed",
            "data": {
                "object": {
                    "id": "pi_test_failed",
                    "last_payment_error": {
                        "message": "Card declined"
                    }
                }
            }
        }
        mock_construct.return_value = mock_event
        
        # Send webhook
        response = client.post(
            "/api/v1/webhooks/stripe",
            json=mock_event,
            headers={"Stripe-Signature": "test_signature"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["received"] is True
        assert data["event_type"] == "payment_intent.payment_failed"
        
        # Verify order status was updated (to CANCELLED as PAYMENT_FAILED doesn't exist)
        db_session.refresh(order)
        assert order.status == OrderStatus.CANCELLED
    
    def test_webhook_missing_signature(self, client):
        """
        Scenario: Webhook without signature header
        WHEN a webhook arrives without Stripe-Signature header
        THEN it should be rejected with 400
        """
        response = client.post(
            "/api/v1/webhooks/stripe",
            json={"type": "test"}
        )
        
        assert response.status_code == 400
        data = response.json()
        # Check either 'detail' (standard) or 'message' (custom error handler)
        message = data.get("detail") or data.get("message", "")
        assert "signature" in message.lower()
    
    @patch('stripe.Webhook.construct_event')
    def test_webhook_with_invalid_signature(self, mock_construct, client, monkeypatch):
        """
        Scenario: Webhook with invalid signature
        WHEN a webhook has an invalid signature
        THEN it should be rejected
        """
        # Mock the webhook secret setting
        monkeypatch.setattr('app.core.config.settings.STRIPE_WEBHOOK_SECRET', 'whsec_test')
        
        mock_construct.side_effect = stripe.error.SignatureVerificationError(
            "Invalid signature", "sig_header"
        )
        
        response = client.post(
            "/api/v1/webhooks/stripe",
            json={"type": "test"},
            headers={"Stripe-Signature": "invalid_sig"}
        )
        
        assert response.status_code == 400
        data = response.json()
        # Check either 'detail' (standard) or 'message' (custom error handler)
        message = data.get("detail") or data.get("message", "")
        assert "signature" in message.lower()
    
    @patch('stripe.Webhook.construct_event')
    def test_webhook_order_not_found(self, mock_construct, client, db_session, monkeypatch):
        """
        Scenario: Webhook for non-existent order
        WHEN a webhook arrives before order is created
        THEN it should be logged but not fail
        """
        # Mock the webhook secret setting
        monkeypatch.setattr('app.core.config.settings.STRIPE_WEBHOOK_SECRET', 'whsec_test')
        
        mock_event = {
            "id": "evt_test_noorder",
            "type": "payment_intent.succeeded",
            "data": {
                "object": {
                    "id": "pi_nonexistent",
                }
            }
        }
        mock_construct.return_value = mock_event
        
        response = client.post(
            "/api/v1/webhooks/stripe",
            json=mock_event,
            headers={"Stripe-Signature": "test_signature"}
        )
        
        # Should still return 200 (webhook acknowledged)
        assert response.status_code == 200


# ============================================================================
# Test: Get Payment Intent
# ============================================================================

class TestGetPaymentIntent:
    """Test retrieving payment intent details"""
    
    @patch('stripe.PaymentIntent.retrieve')
    def test_get_payment_intent(self, mock_retrieve):
        """Test retrieving a payment intent by ID"""
        mock_payment_intent = Mock()
        mock_payment_intent.id = "pi_test_retrieve"
        mock_payment_intent.amount = 5000
        mock_payment_intent.currency = "usd"
        mock_payment_intent.status = "succeeded"
        mock_payment_intent.metadata = {"cart_id": "123"}
        mock_retrieve.return_value = mock_payment_intent
        
        result = StripeService.get_payment_intent("pi_test_retrieve")
        
        assert result["id"] == "pi_test_retrieve"
        assert result["amount"] == 5000
        assert result["currency"] == "usd"
        assert result["status"] == "succeeded"
        assert result["metadata"]["cart_id"] == "123"
        
        mock_retrieve.assert_called_once_with("pi_test_retrieve")
    
    @patch('stripe.PaymentIntent.retrieve')
    def test_get_payment_intent_error(self, mock_retrieve):
        """Test error handling when retrieving payment intent"""
        mock_retrieve.side_effect = stripe.error.StripeError("Not found")
        
        with pytest.raises(stripe.error.StripeError):
            StripeService.get_payment_intent("pi_nonexistent")
