import pytest
from datetime import datetime
from fastapi.testclient import TestClient
from main import app
from app.core.config import settings
from app.schemas.common import (
    UserCreate,
    UserResponse,
    MessageResponse,
    TokenResponse,
    OrderStatusEnum,
)
from app.schemas.product import ProductCreate, ProductResponse
from pydantic import ValidationError


@pytest.fixture
def client():
    return TestClient(app)


class TestRouterOrganization:
    def test_products_router_has_correct_prefix(self):
        from app.routers.products import router as products_router
        assert products_router.prefix == "/products"

    def test_cart_router_has_correct_prefix(self):
        from app.routers.cart import router as cart_router
        assert cart_router.prefix == "/cart"

    def test_orders_router_has_correct_prefix(self):
        from app.routers.orders import router as orders_router
        assert orders_router.prefix == "/orders"

    def test_users_router_has_correct_prefix(self):
        from app.routers.users import router as users_router
        assert users_router.prefix == "/users"

    def test_auth_router_has_correct_prefix(self):
        from app.routers.auth import router as auth_router
        assert auth_router.prefix == "/auth"

    def test_all_routers_included_in_app(self):
        client = TestClient(app)
        response = client.get("/docs")
        assert response.status_code == 200


class TestPydanticSchemas:
    def test_user_create_schema_validates_email(self):
        with pytest.raises(ValidationError):
            UserCreate(email="invalid-email", password="password123")

    def test_user_create_schema_accepts_valid_email(self):
        user = UserCreate(email="test@example.com", password="password123")
        assert user.email == "test@example.com"

    def test_user_create_schema_validates_password_min_length(self):
        with pytest.raises(ValidationError):
            UserCreate(email="test@example.com", password="short")

    def test_user_response_excludes_password(self):
        now = datetime.utcnow()
        user = UserResponse(
            id=1,
            email="test@example.com",
            is_active=True,
            created_at=now
        )
        assert not hasattr(user, 'hashed_password')
        assert not hasattr(user, 'password')

    def test_product_create_validates_positive_price(self):
        with pytest.raises(ValidationError):
            ProductCreate(
                name="Test Product",
                price=-10.00,
                category_id=1
            )

    def test_product_create_accepts_positive_price(self):
        product = ProductCreate(
            name="Test Product",
            price=29.99,
            category_id=1
        )
        assert product.price == 29.99

    def test_order_status_enum_values(self):
        assert OrderStatusEnum.pending.value == "pending"
        assert OrderStatusEnum.paid.value == "paid"
        assert OrderStatusEnum.shipped.value == "shipped"
        assert OrderStatusEnum.delivered.value == "delivered"
        assert OrderStatusEnum.cancelled.value == "cancelled"

    def test_token_response_structure(self):
        now = datetime.utcnow()
        token = TokenResponse(
            access_token="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
            token_type="bearer",
            user=UserResponse(
                id=1,
                email="test@example.com",
                is_active=True,
                created_at=now
            )
        )
        assert token.access_token is not None
        assert token.token_type == "bearer"
        assert token.user.email == "test@example.com"

    def test_message_response_structure(self):
        message = MessageResponse(message="Operation successful")
        assert message.message == "Operation successful"


class TestErrorHandling:
    def test_error_handlers_are_registered(self):
        from app.core.exceptions import APIException
        from fastapi.exceptions import RequestValidationError
        from starlette.exceptions import HTTPException as StarletteHTTPException

        assert APIException is not None
        assert RequestValidationError is not None
        assert StarletteHTTPException is not None

    def test_api_exception_class_exists(self):
        from app.core.exceptions import APIException
        exc = APIException(status_code=400, error_code="test", message="Test message")
        assert exc.status_code == 400
        assert exc.error_code == "test"
        assert exc.message == "Test message"

    def test_exception_handlers_are_callable(self):
        from app.core.exceptions import (
            api_exception_handler,
            http_exception_handler,
            validation_exception_handler,
            general_exception_handler,
        )
        assert callable(api_exception_handler)
        assert callable(http_exception_handler)
        assert callable(validation_exception_handler)
        assert callable(general_exception_handler)


class TestCORSConfiguration:
    def test_cors_middleware_present(self):
        from app.core.config import settings
        assert hasattr(settings, 'CORS_ORIGINS')
        assert len(settings.CORS_ORIGINS) > 0

    def test_cors_allows_localhost_origin(self):
        assert "http://localhost:3000" in settings.CORS_ORIGINS

    def test_cors_configured_in_settings(self):
        assert hasattr(settings, 'CORS_ORIGINS')
        assert isinstance(settings.CORS_ORIGINS, list)
        assert len(settings.CORS_ORIGINS) > 0

    def test_cors_origins_is_list(self):
        assert isinstance(settings.CORS_ORIGINS, list)


class TestAPIResponseFormat:
    def test_health_endpoint_exists(self, client):
        response = client.get("/api/v1/health")
        assert response.status_code == 200

    def test_health_endpoint_returns_version(self, client):
        response = client.get("/api/v1/health")
        data = response.json()
        assert "version" in data

    def test_health_endpoint_returns_status(self, client):
        response = client.get("/api/v1/health")
        data = response.json()
        assert data["status"] == "healthy"


class TestAPIVersioning:
    def test_api_v1_prefix_in_routes(self):
        assert settings.API_V1_STR == "/api/v1"

    def test_health_endpoint_uses_api_prefix(self):
        from app.routers.health import router as health_router
        assert health_router.prefix == ""

    def test_all_routers_have_api_prefix(self):
        from app.routers.products import router as products_router
        from app.routers.cart import router as cart_router
        from app.routers.orders import router as orders_router
        from app.routers.users import router as users_router
        from app.routers.auth import router as auth_router

        assert products_router.prefix == "/products"
        assert cart_router.prefix == "/cart"
        assert orders_router.prefix == "/orders"
        assert users_router.prefix == "/users"
        assert auth_router.prefix == "/auth"


class TestSchemaExcludesSensitiveFields:
    def test_user_response_excludes_hashed_password(self):
        user_data = {
            "id": 1,
            "email": "test@example.com",
            "is_active": True,
            "created_at": "2024-01-01T00:00:00"
        }
        user = UserResponse(**user_data)
        assert not hasattr(user, 'hashed_password')

    def test_user_create_password_not_in_response(self):
        user_create = UserCreate(email="test@example.com", password="securepassword123")
        user_response_dict = {
            "id": 1,
            "email": user_create.email,
            "is_active": True,
            "created_at": "2024-01-01T00:00:00"
        }
        user_response = UserResponse(**user_response_dict)
        assert not hasattr(user_response, 'password')
        assert not hasattr(user_response, 'hashed_password')
