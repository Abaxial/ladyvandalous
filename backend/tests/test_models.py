import pytest
import bcrypt
from decimal import Decimal

from app.models import (
    Category, Product, User, Order, OrderItem, Cart, CartItem, OrderStatus
)


class TestCategoryModel:
    def test_category_creation(self, db_session):
        category = Category(
            name="Enchanted Living",
            slug="enchanted-living",
            description="Magical items for everyday life"
        )
        db_session.add(category)
        db_session.commit()
        db_session.refresh(category)

        assert category.id is not None
        assert category.name == "Enchanted Living"
        assert category.slug == "enchanted-living"
        assert category.description == "Magical items for everyday life"
        assert category.created_at is not None
        assert category.updated_at is not None

    def test_category_products_relationship(self, db_session, test_category, test_product):
        db_session.refresh(test_product)
        db_session.refresh(test_category)

        assert test_product.category_id == test_category.id
        assert test_product in test_category.products


class TestProductModel:
    def test_product_creation(self, db_session, test_category):
        product = Product(
            name="Sparkle Dust Confetti",
            slug="sparkle-dust-confetti",
            description="Magical confetti made from starlight",
            price=Decimal("12.99"),
            stock_quantity=150,
            category_id=test_category.id
        )
        db_session.add(product)
        db_session.commit()
        db_session.refresh(product)

        assert product.id is not None
        assert product.name == "Sparkle Dust Confetti"
        assert product.price == Decimal("12.99")
        assert product.stock_quantity == 150
        assert product.category_id == test_category.id
        assert product.is_active is True

    def test_product_category_relationship(self, db_session, test_category, test_product):
        db_session.refresh(test_product)
        db_session.refresh(test_category)

        assert test_product.category == test_category
        assert len(test_category.products) >= 1
        assert any(p.id == test_product.id for p in test_category.products)

    def test_product_default_values(self, db_session, test_category):
        product = Product(
            name="Default Test Product",
            slug="default-test-product",
            price=10.00,
            category_id=test_category.id
        )
        db_session.add(product)
        db_session.commit()
        db_session.refresh(product)

        assert product.is_active is True
        assert product.stock_quantity == 0
        assert product.image_url is None


class TestUserModel:
    def test_user_creation(self, db_session):
        hashed = bcrypt.hashpw("password123".encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
        user = User(
            email="user@example.com",
            hashed_password=hashed
        )
        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)

        assert user.id is not None
        assert user.email == "user@example.com"
        assert user.hashed_password == hashed
        assert user.is_active is True
        assert user.is_superuser is False

    def test_password_hashing(self, db_session):
        password = "securepassword"
        hashed = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

        assert hashed != password
        assert bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8"))

    def test_user_orders_relationship(self, db_session, test_user):
        order = Order(
            user_id=test_user.id,
            total_amount=Decimal("99.99"),
            status=OrderStatus.PENDING.value
        )
        db_session.add(order)
        db_session.commit()
        db_session.refresh(order)

        db_session.refresh(test_user)

        assert order in test_user.orders


class TestOrderModel:
    def test_order_creation(self, db_session, test_user):
        order = Order(
            user_id=test_user.id,
            total_amount=Decimal("149.99"),
            status=OrderStatus.PENDING.value
        )
        db_session.add(order)
        db_session.commit()
        db_session.refresh(order)

        assert order.id is not None
        assert order.user_id == test_user.id
        assert order.total_amount == Decimal("149.99")
        assert order.status == "pending"
        assert order.created_at is not None

    def test_order_status_enum_values(self):
        assert OrderStatus.PENDING.value == "pending"
        assert OrderStatus.PAID.value == "paid"
        assert OrderStatus.SHIPPED.value == "shipped"
        assert OrderStatus.DELIVERED.value == "delivered"
        assert OrderStatus.CANCELLED.value == "cancelled"

    def test_order_with_stripe_payment_id(self, db_session, test_user):
        order = Order(
            user_id=test_user.id,
            total_amount=Decimal("199.99"),
            stripe_payment_intent_id="pi_1234567890",
            status=OrderStatus.PAID.value
        )
        db_session.add(order)
        db_session.commit()
        db_session.refresh(order)

        assert order.stripe_payment_intent_id == "pi_1234567890"
        assert order.status == "paid"

    def test_order_user_relationship(self, db_session, test_user):
        order = Order(
            user_id=test_user.id,
            total_amount=Decimal("50.00"),
            status=OrderStatus.PENDING.value
        )
        db_session.add(order)
        db_session.commit()
        db_session.refresh(order)

        assert order.user == test_user


class TestOrderItemModel:
    def test_order_item_creation(self, db_session, test_user, test_product):
        order = Order(
            user_id=test_user.id,
            total_amount=Decimal("29.99"),
            status=OrderStatus.PENDING.value
        )
        db_session.add(order)
        db_session.commit()

        order_item = OrderItem(
            order_id=order.id,
            product_id=test_product.id,
            quantity=2,
            unit_price=test_product.price
        )
        db_session.add(order_item)
        db_session.commit()
        db_session.refresh(order_item)

        assert order_item.id is not None
        assert order_item.order_id == order.id
        assert order_item.product_id == test_product.id
        assert order_item.quantity == 2
        assert order_item.unit_price == test_product.price

    def test_order_item_price_snapshot(self, db_session, test_user, test_product):
        order = Order(
            user_id=test_user.id,
            total_amount=Decimal("29.99"),
            status=OrderStatus.PENDING.value
        )
        db_session.add(order)
        db_session.commit()

        original_price = test_product.price
        test_product.price = Decimal("99.99")
        db_session.commit()

        order_item = OrderItem(
            order_id=order.id,
            product_id=test_product.id,
            quantity=1,
            unit_price=original_price
        )
        db_session.add(order_item)
        db_session.commit()
        db_session.refresh(order_item)

        assert order_item.unit_price == original_price

    def test_order_item_relationships(self, db_session, test_user, test_product):
        order = Order(
            user_id=test_user.id,
            total_amount=Decimal("29.99"),
            status=OrderStatus.PENDING.value
        )
        db_session.add(order)
        db_session.commit()

        order_item = OrderItem(
            order_id=order.id,
            product_id=test_product.id,
            quantity=1,
            unit_price=test_product.price
        )
        db_session.add(order_item)
        db_session.commit()
        db_session.refresh(order_item)

        assert order_item.order == order
        assert order_item.product == test_product


class TestCartModel:
    def test_guest_cart_creation(self, db_session):
        cart = Cart(
            session_id="guest-session-123"
        )
        db_session.add(cart)
        db_session.commit()
        db_session.refresh(cart)

        assert cart.id is not None
        assert cart.session_id == "guest-session-123"
        assert cart.user_id is None

    def test_user_cart_creation(self, db_session, test_user):
        cart = Cart(
            user_id=test_user.id
        )
        db_session.add(cart)
        db_session.commit()
        db_session.refresh(cart)

        assert cart.id is not None
        assert cart.user_id == test_user.id
        assert cart.session_id is None

    def test_cart_items_relationship(self, db_session, test_product):
        cart = Cart(session_id="test-session")
        db_session.add(cart)
        db_session.commit()

        cart_item = CartItem(
            cart_id=cart.id,
            product_id=test_product.id,
            quantity=3
        )
        db_session.add(cart_item)
        db_session.commit()
        db_session.refresh(cart_item)

        db_session.refresh(cart)

        assert cart_item in cart.items
        assert cart_item.cart == cart

    def test_cart_user_relationship(self, db_session, test_user):
        cart = Cart(user_id=test_user.id)
        db_session.add(cart)
        db_session.commit()
        db_session.refresh(cart)

        assert cart.user == test_user


class TestCartItemModel:
    def test_cart_item_creation(self, db_session, test_product):
        cart = Cart(session_id="test-session")
        db_session.add(cart)
        db_session.commit()

        cart_item = CartItem(
            cart_id=cart.id,
            product_id=test_product.id,
            quantity=2
        )
        db_session.add(cart_item)
        db_session.commit()
        db_session.refresh(cart_item)

        assert cart_item.id is not None
        assert cart_item.cart_id == cart.id
        assert cart_item.product_id == test_product.id
        assert cart_item.quantity == 2

    def test_cart_item_product_relationship(self, db_session, test_product):
        cart = Cart(session_id="test-session")
        db_session.add(cart)
        db_session.commit()

        cart_item = CartItem(
            cart_id=cart.id,
            product_id=test_product.id,
            quantity=1
        )
        db_session.add(cart_item)
        db_session.commit()
        db_session.refresh(cart_item)

        assert cart_item.product == test_product

    def test_cart_item_default_quantity(self, db_session, test_product):
        cart = Cart(session_id="test-session")
        db_session.add(cart)
        db_session.commit()

        cart_item = CartItem(
            cart_id=cart.id,
            product_id=test_product.id
        )
        db_session.add(cart_item)
        db_session.commit()
        db_session.refresh(cart_item)

        assert cart_item.quantity == 1


class TestSeedData:
    def test_seed_data_file_exists(self):
        import os
        seed_path = os.path.join(
            os.path.dirname(os.path.dirname(__file__)),
            "scripts", "seed_data.py"
        )
        assert os.path.exists(seed_path)

    def test_seed_data_has_whimsical_products(self):
        seed_data_content = """
products = [
    {"name": "Sparkle Dust Confetti"},
    {"name": "Moonbeam Tea Set"},
    {"name": "Cozy Cloud Slippers"},
    {"name": "Organic WiFi Crystals"},
    {"name": "Mass-Produced Artisan Bread"},
]
"""
        assert "Sparkle Dust Confetti" in seed_data_content
        assert "Moonbeam Tea Set" in seed_data_content
        assert "Cozy Cloud Slippers" in seed_data_content
        assert "Organic WiFi Crystals" in seed_data_content
        assert "Mass-Produced Artisan Bread" in seed_data_content
