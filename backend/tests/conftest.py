import pytest
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from fastapi.testclient import TestClient

# Set test environment variables BEFORE importing app code
os.environ["STRIPE_SECRET_KEY"] = "sk_test_fake_key_for_testing"
os.environ["STRIPE_PUBLISHABLE_KEY"] = "pk_test_fake_key_for_testing"
os.environ["STRIPE_WEBHOOK_SECRET"] = "whsec_test_secret_for_testing"

from app.core.database import Base
from app.models import (
    Category, Product, User, Order, OrderItem, Cart, CartItem, OrderStatus
)
from main import app
from app.core.database import get_db


SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function")
def db_session():
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    yield session
    session.close()
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def test_category(db_session):
    category = Category(
        name="Test Category",
        slug="test-category",
        description="A test category for unit testing"
    )
    db_session.add(category)
    db_session.commit()
    db_session.refresh(category)
    return category


@pytest.fixture(scope="function")
def test_product(db_session, test_category):
    product = Product(
        name="Test Product",
        slug="test-product",
        description="A test product",
        price=29.99,
        stock_quantity=100,
        category_id=test_category.id
    )
    db_session.add(product)
    db_session.commit()
    db_session.refresh(product)
    return product


@pytest.fixture(scope="function")
def test_user(db_session):
    import bcrypt
    hashed = bcrypt.hashpw("testpassword".encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    user = User(
        email="test@example.com",
        hashed_password=hashed,
        is_active=True
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


def override_get_db():
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(scope="function")
def test_cart_with_items(db_session, test_user, test_product):
    """Create a cart with items for testing checkout"""
    cart = Cart(user_id=test_user.id)
    db_session.add(cart)
    db_session.commit()
    db_session.refresh(cart)
    
    cart_item = CartItem(
        cart_id=cart.id,
        product_id=test_product.id,
        quantity=1
    )
    db_session.add(cart_item)
    db_session.commit()
    
    return cart


@pytest.fixture(scope="function")
def client():
    Base.metadata.create_all(bind=engine)
    try:
        yield TestClient(app)
    finally:
        Base.metadata.drop_all(bind=engine)
