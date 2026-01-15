import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models import Category, Product
from app.schemas.product import ProductResponse


class TestProductListing:
    """Tests for Requirement: Product Listing"""

    def test_list_products_returns_paginated_results(self, client, db_session, test_category):
        product1 = Product(
            name="Product 1",
            slug="product-1",
            price=19.99,
            stock_quantity=10,
            category_id=test_category.id
        )
        product2 = Product(
            name="Product 2",
            slug="product-2",
            price=29.99,
            stock_quantity=20,
            category_id=test_category.id
        )
        db_session.add_all([product1, product2])
        db_session.commit()

        response = client.get("/api/v1/products")
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
        assert "total" in data
        assert "page" in data
        assert "page_size" in data
        assert "total_pages" in data
        assert len(data["items"]) >= 2

    def test_list_products_pagination(self, client, db_session, test_category):
        for i in range(5):
            product = Product(
                name=f"PageTest Product {i}",
                slug=f"pagetest-product-{i}",
                price=10.00 + i,
                stock_quantity=10,
                category_id=test_category.id
            )
            db_session.add(product)
        db_session.commit()

        response = client.get("/api/v1/products?page=1&page_size=2")
        assert response.status_code == 200
        data = response.json()
        assert data["page"] == 1
        assert data["page_size"] == 2
        assert len(data["items"]) == 2
        assert data["total"] >= 5

        response = client.get("/api/v1/products?page=2&page_size=2")
        data = response.json()
        assert data["page"] == 2
        assert len(data["items"]) == 2

    def test_list_products_shows_availability_status(self, client, db_session, test_category):
        in_stock = Product(
            name="In Stock Product",
            slug="in-stock",
            price=19.99,
            stock_quantity=10,
            category_id=test_category.id
        )
        out_of_stock = Product(
            name="Out of Stock Product",
            slug="out-of-stock",
            price=29.99,
            stock_quantity=0,
            category_id=test_category.id
        )
        db_session.add_all([in_stock, out_of_stock])
        db_session.commit()

        response = client.get("/api/v1/products")
        assert response.status_code == 200
        data = response.json()
        product_names = [p["name"] for p in data["items"]]

        assert "In Stock Product" in product_names
        assert "Out of Stock Product" in product_names

        for item in data["items"]:
            assert "stock_quantity" in item
            assert "is_active" in item

    def test_list_products_empty_category(self, client, db_session):
        new_category = Category(
            name="Empty Category",
            slug="empty-category",
            description="This category has no products"
        )
        db_session.add(new_category)
        db_session.commit()

        response = client.get(f"/api/v1/products?category_id={new_category.id}")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 0
        assert len(data["items"]) == 0


class TestProductFiltering:
    """Tests for Requirement: Product Filtering"""

    def test_filter_by_category(self, client, db_session, test_category):
        product1 = Product(
            name="Category Product",
            slug="category-product",
            price=19.99,
            stock_quantity=10,
            category_id=test_category.id
        )
        db_session.add(product1)
        db_session.commit()

        response = client.get(f"/api/v1/products?category_id={test_category.id}")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] >= 1

    def test_filter_by_price_range(self, client, db_session, test_category):
        cheap = Product(
            name="Cheap Product",
            slug="cheap-product",
            price=10.00,
            stock_quantity=10,
            category_id=test_category.id
        )
        expensive = Product(
            name="Expensive Product",
            slug="expensive-product",
            price=100.00,
            stock_quantity=10,
            category_id=test_category.id
        )
        db_session.add_all([cheap, expensive])
        db_session.commit()

        response = client.get("/api/v1/products?min_price=20&max_price=50")
        assert response.status_code == 200
        data = response.json()
        for item in data["items"]:
            assert item["price"] >= 20
            assert item["price"] <= 50

    def test_filter_in_stock_only(self, client, db_session, test_category):
        in_stock = Product(
            name="In Stock",
            slug="in-stock-product",
            price=19.99,
            stock_quantity=10,
            category_id=test_category.id
        )
        out_of_stock = Product(
            name="Out Of Stock",
            slug="out-of-stock-product",
            price=29.99,
            stock_quantity=0,
            category_id=test_category.id
        )
        db_session.add_all([in_stock, out_of_stock])
        db_session.commit()

        response = client.get("/api/v1/products?in_stock=true")
        assert response.status_code == 200
        data = response.json()
        for item in data["items"]:
            assert item["stock_quantity"] > 0

    def test_multiple_filters(self, client, db_session, test_category):
        matching = Product(
            name="Matching Product",
            slug="matching-product",
            price=25.00,
            stock_quantity=10,
            category_id=test_category.id
        )
        non_matching = Product(
            name="Non Matching",
            slug="non-matching",
            price=5.00,
            stock_quantity=0,
            category_id=test_category.id
        )
        db_session.add_all([matching, non_matching])
        db_session.commit()

        response = client.get(
            f"/api/v1/products?category_id={test_category.id}&min_price=20&max_price=50&in_stock=true"
        )
        assert response.status_code == 200
        data = response.json()
        assert data["total"] >= 1
        for item in data["items"]:
            assert item["stock_quantity"] > 0
            assert item["price"] >= 20
            assert item["price"] <= 50


class TestProductSorting:
    """Tests for Requirement: Product Sorting"""

    def test_sort_by_price_ascending(self, client, db_session, test_category):
        p1 = Product(name="Expensive", slug="expensive-sort", price=100.00, stock_quantity=1, category_id=test_category.id)
        p2 = Product(name="Cheap", slug="cheap-sort", price=10.00, stock_quantity=1, category_id=test_category.id)
        p3 = Product(name="Medium", slug="medium-sort", price=50.00, stock_quantity=1, category_id=test_category.id)
        db_session.add_all([p1, p2, p3])
        db_session.commit()

        response = client.get("/api/v1/products?sort_by=price_asc")
        assert response.status_code == 200
        data = response.json()
        prices = [item["price"] for item in data["items"]]
        assert prices == sorted(prices)

    def test_sort_by_price_descending(self, client, db_session, test_category):
        p1 = Product(name="Expensive", slug="expensive-sort-desc", price=100.00, stock_quantity=1, category_id=test_category.id)
        p2 = Product(name="Cheap", slug="cheap-sort-desc", price=10.00, stock_quantity=1, category_id=test_category.id)
        db_session.add_all([p1, p2])
        db_session.commit()

        response = client.get("/api/v1/products?sort_by=price_desc")
        assert response.status_code == 200
        data = response.json()
        prices = [item["price"] for item in data["items"]]
        assert prices == sorted(prices, reverse=True)

    def test_sort_by_newest(self, client, db_session, test_category):
        import datetime
        old_product = Product(
            name="Old Product",
            slug="old-product",
            price=10.00,
            stock_quantity=1,
            category_id=test_category.id,
            created_at=datetime.datetime.utcnow() - datetime.timedelta(days=30)
        )
        new_product = Product(
            name="New Product",
            slug="new-product",
            price=20.00,
            stock_quantity=1,
            category_id=test_category.id,
            created_at=datetime.datetime.utcnow()
        )
        db_session.add_all([old_product, new_product])
        db_session.commit()

        response = client.get("/api/v1/products?sort_by=newest")
        assert response.status_code == 200
        data = response.json()
        items = data["items"]
        new_idx = next((i for i, p in enumerate(items) if p["name"] == "New Product"), -1)
        old_idx = next((i for i, p in enumerate(items) if p["name"] == "Old Product"), -1)
        assert new_idx < old_idx

    def test_sort_by_name_ascending(self, client, db_session, test_category):
        p1 = Product(name="Zebra", slug="zebra-product", price=10.00, stock_quantity=1, category_id=test_category.id)
        p2 = Product(name="Apple", slug="apple-product", price=20.00, stock_quantity=1, category_id=test_category.id)
        db_session.add_all([p1, p2])
        db_session.commit()

        response = client.get("/api/v1/products?sort_by=name_asc")
        assert response.status_code == 200
        data = response.json()
        names = [item["name"] for item in data["items"]]
        assert names == sorted(names)


class TestProductSearch:
    """Tests for Requirement: Product Search"""

    def test_search_by_name(self, client, db_session, test_category):
        target = Product(
            name="Vintage Dress",
            slug="vintage-dress",
            price=49.99,
            stock_quantity=5,
            category_id=test_category.id
        )
        other = Product(
            name="Modern Shirt",
            slug="modern-shirt",
            price=29.99,
            stock_quantity=10,
            category_id=test_category.id
        )
        db_session.add_all([target, other])
        db_session.commit()

        response = client.get("/api/v1/products?search=vintage")
        assert response.status_code == 200
        data = response.json()
        names = [item["name"] for item in data["items"]]
        assert "Vintage Dress" in names
        assert "Modern Shirt" not in names

    def test_search_by_description(self, client, db_session, test_category):
        target = Product(
            name="Generic Product",
            slug="generic-product",
            price=19.99,
            stock_quantity=10,
            description="This is a handmade leather wallet",
            category_id=test_category.id
        )
        other = Product(
            name="Other Product",
            slug="other-search-product",
            price=24.99,
            stock_quantity=5,
            description="A plastic toy",
            category_id=test_category.id
        )
        db_session.add_all([target, other])
        db_session.commit()

        response = client.get("/api/v1/products?search=leather")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] >= 1
        names = [item["name"] for item in data["items"]]
        assert "Generic Product" in names

    def test_search_no_results(self, client, db_session, test_category):
        product = Product(
            name="Random Product",
            slug="random-search-product",
            price=15.00,
            stock_quantity=10,
            category_id=test_category.id
        )
        db_session.add(product)
        db_session.commit()

        response = client.get("/api/v1/products?search=xyznonexistent")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 0
        assert len(data["items"]) == 0

    def test_search_endpoint(self, client, db_session, test_category):
        target = Product(
            name="Search Target",
            slug="search-target",
            price=39.99,
            stock_quantity=3,
            category_id=test_category.id
        )
        db_session.add(target)
        db_session.commit()

        response = client.get("/api/v1/products/search?q=Target")
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
        assert "total" in data


class TestProductDetail:
    """Tests for Requirement: Product Detail Page"""

    def test_get_product_by_id(self, client, db_session, test_product):
        response = client.get(f"/api/v1/products/{test_product.id}")
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == test_product.id
        assert data["name"] == test_product.name
        assert data["price"] == float(test_product.price)
        assert "description" in data
        assert "image_url" in data
        assert "stock_quantity" in data

    def test_get_product_not_found(self, client):
        response = client.get("/api/v1/products/99999")
        assert response.status_code == 404

    def test_get_product_includes_category(self, client, db_session, test_category):
        product = Product(
            name="Category Test Product",
            slug="category-test-product",
            price=29.99,
            stock_quantity=5,
            category_id=test_category.id
        )
        db_session.add(product)
        db_session.commit()
        db_session.refresh(product)

        response = client.get(f"/api/v1/products/{product.id}")
        assert response.status_code == 200
        data = response.json()
        assert "category" in data
        assert data["category"]["id"] == test_category.id
        assert data["category"]["name"] == test_category.name

    def test_get_product_includes_timestamps(self, client, db_session, test_product):
        response = client.get(f"/api/v1/products/{test_product.id}")
        assert response.status_code == 200
        data = response.json()
        assert "created_at" in data
        assert "updated_at" in data


class TestCategoryEndpoints:
    """Tests for Requirement: Category Navigation"""

    def test_list_categories(self, client, db_session, test_category):
        response = client.get("/api/v1/products/categories/list")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        category_ids = [c["id"] for c in data]
        assert test_category.id in category_ids

    def test_get_category(self, client, db_session, test_category):
        response = client.get(f"/api/v1/products/categories/{test_category.id}")
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == test_category.id
        assert data["name"] == test_category.name
        assert data["slug"] == test_category.slug

    def test_get_category_not_found(self, client):
        response = client.get("/api/v1/products/categories/99999")
        assert response.status_code == 404


class TestInactiveProducts:
    """Tests for inactive product handling"""

    def test_inactive_products_not_listed(self, client, db_session, test_category):
        active = Product(
            name="Active Product",
            slug="active-test-product",
            price=15.00,
            stock_quantity=10,
            is_active=True,
            category_id=test_category.id
        )
        inactive = Product(
            name="Inactive Product",
            slug="inactive-test-product",
            price=20.00,
            stock_quantity=5,
            is_active=False,
            category_id=test_category.id
        )
        db_session.add_all([active, inactive])
        db_session.commit()

        response = client.get("/api/v1/products")
        assert response.status_code == 200
        data = response.json()
        names = [item["name"] for item in data["items"]]
        assert "Active Product" in names
        assert "Inactive Product" not in names

    def test_inactive_products_not_found_by_id(self, client, db_session, test_category):
        inactive = Product(
            name="Inactive By ID",
            slug="inactive-by-id",
            price=25.00,
            stock_quantity=3,
            is_active=False,
            category_id=test_category.id
        )
        db_session.add(inactive)
        db_session.commit()

        response = client.get(f"/api/v1/products/{inactive.id}")
        assert response.status_code == 404


class TestSearchEndpoint:
    """Tests for search endpoint specifically"""

    def test_search_endpoint_returns_stock_quantity(self, client, db_session, test_category):
        product = Product(
            name="Search Stock Test",
            slug="search-stock-test",
            price=35.00,
            stock_quantity=42,
            category_id=test_category.id
        )
        db_session.add(product)
        db_session.commit()

        response = client.get("/api/v1/products/search?q=Stock")
        assert response.status_code == 200
        data = response.json()
        assert len(data["items"]) >= 1
        item = data["items"][0]
        assert "stock_quantity" in item
        assert item["stock_quantity"] == 42

    def test_search_endpoint_returns_is_active(self, client, db_session, test_category):
        product = Product(
            name="Search Active Test",
            slug="search-active-test",
            price=25.00,
            stock_quantity=10,
            is_active=True,
            category_id=test_category.id
        )
        db_session.add(product)
        db_session.commit()

        response = client.get("/api/v1/products/search?q=Active")
        assert response.status_code == 200
        data = response.json()
        assert len(data["items"]) >= 1
        item = data["items"][0]
        assert "is_active" in item
        assert item["is_active"] == True

    def test_search_with_special_characters(self, client, db_session, test_category):
        product = Product(
            name="Product with quotes & special chars",
            slug="product-with-quotes",
            price=19.99,
            stock_quantity=5,
            category_id=test_category.id
        )
        db_session.add(product)
        db_session.commit()

        response = client.get("/api/v1/products/search?q=quotes")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] >= 1


class TestPriceFilteringEdgeCases:
    """Tests for edge cases in price filtering"""

    def test_min_price_greater_than_max_returns_empty(self, client, db_session, test_category):
        product = Product(
            name="Expensive Item",
            slug="expensive-item",
            price=100.00,
            stock_quantity=10,
            category_id=test_category.id
        )
        db_session.add(product)
        db_session.commit()

        response = client.get("/api/v1/products?min_price=200&max_price=50")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 0

    def test_zero_min_price_works(self, client, db_session, test_category):
        product = Product(
            name="Freeish Product",
            slug="freeish-product",
            price=0.01,
            stock_quantity=10,
            category_id=test_category.id
        )
        db_session.add(product)
        db_session.commit()

        response = client.get("/api/v1/products?min_price=0")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] >= 1


class TestSortByPopularity:
    """Tests for popularity sorting"""

    def test_sort_by_popularity_orders_by_id(self, client, db_session, test_category):
        p1 = Product(name="First Product", slug="first-popular", price=10.00, stock_quantity=1, category_id=test_category.id)
        p2 = Product(name="Second Product", slug="second-popular", price=20.00, stock_quantity=1, category_id=test_category.id)
        db_session.add_all([p1, p2])
        db_session.commit()

        response = client.get("/api/v1/products?sort_by=popular")
        assert response.status_code == 200
        data = response.json()
        ids = [item["id"] for item in data["items"]]
        assert ids == sorted(ids)
