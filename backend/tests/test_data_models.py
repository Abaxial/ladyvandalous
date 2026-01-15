import pytest
from decimal import Decimal
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from app.core.database import Base, get_db
from app.models.category import Category
from app.models.product import Product
from app.models.user import User
from app.models.order import Order, OrderStatus
from app.models.order_item import OrderItem
from app.models.cart import Cart
from app.models.cart_item import CartItem
import bcrypt


@pytest.fixture
def engine():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    return engine


@pytest.fixture
def db_session(engine):
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def override_get_db(db_session):
    def _override():
        try:
            yield db_session
        finally:
            pass
    return _override


class TestCategoryModel:
    def test_category_creation(self, db_session):
        category = Category(
            name="Test Category",
            slug="test-category",
            description="A test category"
        )
        db_session.add(category)
        db_session.commit()

        assert category.id is not None
        assert category.name == "Test Category"
        assert category.slug == "test-category"
        assert category.description == "A test category"
        assert category.created_at is not None
        assert category.updated_at is not None

    def test_category_relationship_with_products(self, db_session):
        category = Category(
            name="Test Category",
            slug="test-category",
            description="A test category"
        )
        db_session.add(category)
        db_session.flush()

        product = Product(
            name="Test Product",
            slug="test-product",
            description="A test product",
            price=29.99,
            category_id=category.id
        )
        db_session.add(product)
        db_session.commit()

        db_session.refresh(category)

        assert len(category.products) == 1
        assert category.products[0].name == "Test Product"


class TestProductModel:
    def test_product_creation(self, db_session):
        category = Category(
            name="Test Category",
            slug="test-category",
            description="A test category"
        )
        db_session.add(category)
        db_session.flush()

        product = Product(
            name="Test Product",
            slug="test-product",
            description="A test product",
            price=29.99,
            category_id=category.id,
            stock_quantity=100,
            image_url="https://example.com/image.jpg"
        )
        db_session.add(product)
        db_session.commit()

        assert product.id is not None
        assert product.name == "Test Product"
        assert product.price == Decimal("29.99")
        assert product.stock_quantity == 100
        assert product.category_id == category.id

    def test_product_category_relationship(self, db_session):
        category = Category(
            name="Test Category",
            slug="test-category",
            description="A test category"
        )
        db_session.add(category)
        db_session.flush()

        product = Product(
            name="Test Product",
            slug="test-product",
            description="A test product",
            price=29.99,
            category_id=category.id
        )
        db_session.add(product)
        db_session.commit()

        db_session.refresh(product)

        assert product.category is not None
        assert product.category.name == "Test Category"


class TestUserModel:
    def test_user_creation_with_password_hashing(self, db_session):
        password = "securepassword123"
        hashed = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

        user = User(
            email="test@example.com",
            hashed_password=hashed,
            is_active=True,
            is_superuser=False
        )
        db_session.add(user)
        db_session.commit()

        assert user.id is not None
        assert user.email == "test@example.com"
        assert user.hashed_password != password
        assert bcrypt.checkpw(password.encode("utf-8"), user.hashed_password.encode("utf-8"))

    def test_user_with_orders_relationship(self, db_session):
        user = User(
            email="test@example.com",
            hashed_password=bcrypt.hashpw("password".encode("utf-8"), bcrypt.gensalt()).decode("utf-8"),
            is_active=True
        )
        db_session.add(user)
        db_session.flush()

        order = Order(
            user_id=user.id,
            status=OrderStatus.PENDING,
            total_amount=99.99
        )
        db_session.add(order)
        db_session.commit()

        db_session.refresh(user)

        assert len(user.orders) == 1
        assert user.orders[0].total_amount == Decimal("99.99")

    def test_user_with_carts_relationship(self, db_session):
        user = User(
            email="test@example.com",
            hashed_password=bcrypt.hashpw("password".encode("utf-8"), bcrypt.gensalt()).decode("utf-8"),
            is_active=True
        )
        db_session.add(user)
        db_session.flush()

        cart = Cart(user_id=user.id)
        db_session.add(cart)
        db_session.commit()

        db_session.refresh(user)

        assert len(user.carts) == 1


class TestOrderModel:
    def test_order_creation(self, db_session):
        user = User(
            email="test@example.com",
            hashed_password=bcrypt.hashpw("password".encode("utf-8"), bcrypt.gensalt()).decode("utf-8"),
            is_active=True
        )
        db_session.add(user)
        db_session.flush()

        order = Order(
            user_id=user.id,
            status=OrderStatus.PENDING,
            total_amount=149.99,
            stripe_payment_intent_id="pi_test123",
            shipping_address="123 Test St"
        )
        db_session.add(order)
        db_session.commit()

        assert order.id is not None
        assert order.status == OrderStatus.PENDING
        assert order.total_amount == Decimal("149.99")
        assert order.stripe_payment_intent_id == "pi_test123"

    def test_order_status_enum(self):
        assert OrderStatus.PENDING.value == "pending"
        assert OrderStatus.PAID.value == "paid"
        assert OrderStatus.SHIPPED.value == "shipped"
        assert OrderStatus.DELIVERED.value == "delivered"
        assert OrderStatus.CANCELLED.value == "cancelled"


class TestOrderItemModel:
    def test_order_item_creation_with_price_snapshot(self, db_session):
        category = Category(name="Test Category", slug="test-category")
        db_session.add(category)
        db_session.flush()

        product = Product(
            name="Test Product",
            slug="test-product",
            price=29.99,
            category_id=category.id
        )
        db_session.add(product)
        db_session.flush()

        user = User(
            email="test@example.com",
            hashed_password=bcrypt.hashpw("password".encode("utf-8"), bcrypt.gensalt()).decode("utf-8"),
            is_active=True
        )
        db_session.add(user)
        db_session.flush()

        order = Order(
            user_id=user.id,
            status=OrderStatus.PENDING,
            total_amount=59.98
        )
        db_session.add(order)
        db_session.flush()

        order_item = OrderItem(
            order_id=order.id,
            product_id=product.id,
            quantity=2,
            unit_price=29.99
        )
        db_session.add(order_item)
        db_session.commit()

        assert order_item.id is not None
        assert order_item.quantity == 2
        assert order_item.unit_price == Decimal("29.99")

        db_session.refresh(product)
        product.price = Decimal("39.99")

        assert order_item.unit_price == Decimal("29.99")
        assert product.price == Decimal("39.99")


class TestCartModel:
    def test_guest_cart_creation_with_session(self, db_session):
        cart = Cart(session_id="guest-session-123")
        db_session.add(cart)
        db_session.commit()

        assert cart.id is not None
        assert cart.session_id == "guest-session-123"
        assert cart.user_id is None

    def test_user_cart_creation(self, db_session):
        user = User(
            email="test@example.com",
            hashed_password=bcrypt.hashpw("password".encode("utf-8"), bcrypt.gensalt()).decode("utf-8"),
            is_active=True
        )
        db_session.add(user)
        db_session.commit()

        cart = Cart(user_id=user.id)
        db_session.add(cart)
        db_session.commit()

        assert cart.id is not None
        assert cart.user_id == user.id
        assert cart.session_id is None


class TestCartItemModel:
    def test_cart_item_creation(self, db_session):
        category = Category(name="Test Category", slug="test-category")
        db_session.add(category)
        db_session.flush()

        product = Product(
            name="Test Product",
            slug="test-product",
            price=29.99,
            category_id=category.id
        )
        db_session.add(product)
        db_session.flush()

        cart = Cart(session_id="guest-session-123")
        db_session.add(cart)
        db_session.flush()

        cart_item = CartItem(
            cart_id=cart.id,
            product_id=product.id,
            quantity=3
        )
        db_session.add(cart_item)
        db_session.commit()

        assert cart_item.id is not None
        assert cart_item.quantity == 3

    def test_cart_item_unique_constraint(self, db_session):
        category = Category(name="Test Category", slug="test-category")
        db_session.add(category)
        db_session.flush()

        product = Product(
            name="Test Product",
            slug="test-product",
            price=29.99,
            category_id=category.id
        )
        db_session.add(product)
        db_session.flush()

        cart = Cart(session_id="guest-session-123")
        db_session.add(cart)
        db_session.flush()

        cart_item1 = CartItem(
            cart_id=cart.id,
            product_id=product.id,
            quantity=2
        )
        db_session.add(cart_item1)
        db_session.commit()

        cart_item2 = CartItem(
            cart_id=cart.id,
            product_id=product.id,
            quantity=5
        )

        with pytest.raises(Exception):
            db_session.add(cart_item2)
            db_session.commit()


class TestModelRelationships:
    def test_order_with_items(self, db_session):
        category = Category(name="Test Category", slug="test-category")
        db_session.add(category)
        db_session.flush()

        product1 = Product(name="Product 1", slug="product-1", price=10.00, category_id=category.id)
        product2 = Product(name="Product 2", slug="product-2", price=20.00, category_id=category.id)
        db_session.add_all([product1, product2])
        db_session.flush()

        user = User(
            email="test@example.com",
            hashed_password=bcrypt.hashpw("password".encode("utf-8"), bcrypt.gensalt()).decode("utf-8"),
            is_active=True
        )
        db_session.add(user)
        db_session.flush()

        order = Order(
            user_id=user.id,
            status=OrderStatus.PENDING,
            total_amount=40.00
        )
        db_session.add(order)
        db_session.flush()

        item1 = OrderItem(order_id=order.id, product_id=product1.id, quantity=1, unit_price=10.00)
        item2 = OrderItem(order_id=order.id, product_id=product2.id, quantity=1, unit_price=20.00)
        db_session.add_all([item1, item2])
        db_session.commit()

        db_session.refresh(order)

        assert len(order.items) == 2
        assert order.total_amount == 40.00

    def test_cart_with_items(self, db_session):
        category = Category(name="Test Category", slug="test-category")
        db_session.add(category)
        db_session.flush()

        product1 = Product(name="Product 1", slug="product-1", price=10.00, category_id=category.id)
        product2 = Product(name="Product 2", slug="product-2", price=20.00, category_id=category.id)
        db_session.add_all([product1, product2])
        db_session.flush()

        cart = Cart(session_id="guest-session-123")
        db_session.add(cart)
        db_session.flush()

        item1 = CartItem(cart_id=cart.id, product_id=product1.id, quantity=2)
        item2 = CartItem(cart_id=cart.id, product_id=product2.id, quantity=1)
        db_session.add_all([item1, item2])
        db_session.commit()

        db_session.refresh(cart)

        assert len(cart.items) == 2
        assert cart.items[0].quantity == 2


class TestSeedDataWhimsicalProducts:
    def test_whimsical_product_names_in_seed_script(self):
        import sys
        import os
        test_file = os.path.abspath(__file__)
        tests_dir = os.path.dirname(test_file)
        backend_dir = os.path.dirname(tests_dir)
        seed_script_path = os.path.join(backend_dir, "scripts", "seed_data.py")

        with open(seed_script_path, "r") as f:
            seed_content = f.read()

        whimsical_products = [
            "Sparkle Dust Confetti",
            "Moonbeam Tea Set",
            "Cozy Cloud Slippers",
            "Organic WiFi Crystals",
            "Mass-Produced Artisan Bread",
            "Dragon Scale Scarf",
            "Vampire Proof Mirrors",
            "Unicorn Hair Extensions",
            "Invisible Cat Tower",
            "Time-Traveling Hot Sauce",
            "Phoenix Feather Duster",
            "Fairy Jar Lights"
        ]

        for product in whimsical_products:
            assert product in seed_content, f"Whimsical product '{product}' not found in seed script"
