from fastapi import APIRouter, HTTPException, status, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_, and_
from typing import Optional, List
from app.core.database import get_db
from app.schemas.product import (
    ProductResponse,
    ProductListResponse,
    CategoryResponse,
    CategoryBase,
)
from app.schemas.common import PaginatedResponse, MessageResponse
from app.models.product import Product
from app.models.category import Category

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("", response_model=PaginatedResponse)
async def list_products(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    category_id: Optional[int] = Query(None, description="Filter by category"),
    min_price: Optional[float] = Query(None, ge=0, description="Minimum price"),
    max_price: Optional[float] = Query(None, ge=0, description="Maximum price"),
    in_stock: Optional[bool] = Query(None, description="Filter for in-stock items only"),
    sort_by: Optional[str] = Query("newest", description="Sort: newest, price_asc, price_desc, name_asc, name_desc, popular"),
    search: Optional[str] = Query(None, description="Search products"),
):
    query = db.query(Product).filter(Product.is_active == True)

    if category_id:
        query = query.filter(Product.category_id == category_id)

    if min_price is not None:
        query = query.filter(Product.price >= min_price)

    if max_price is not None:
        query = query.filter(Product.price <= max_price)

    if in_stock is True:
        query = query.filter(Product.stock_quantity > 0)

    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                Product.name.ilike(search_term),
                Product.description.ilike(search_term),
            )
        )

    total = query.count()

    sort_options = {
        "newest": Product.created_at.desc(),
        "price_asc": Product.price.asc(),
        "price_desc": Product.price.desc(),
        "name_asc": Product.name.asc(),
        "name_desc": Product.name.desc(),
        "popular": Product.id.asc(),
    }
    sort_column = sort_options.get(sort_by or "newest", Product.created_at.desc())
    query = query.order_by(sort_column)

    offset = (page - 1) * page_size
    products = query.offset(offset).limit(page_size).all()

    items = []
    for p in products:
        price_val = float(p.price) if p.price is not None else 0.0
        items.append({
            "id": p.id,
            "name": p.name,
            "slug": p.slug,
            "price": price_val,
            "image_url": p.image_url,
            "category_name": p.category.name if p.category else None,
            "stock_quantity": p.stock_quantity,
            "is_active": p.is_active,
        })

    total_pages = (total + page_size - 1) // page_size if total > 0 else 0

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }


@router.get("/search", response_model=PaginatedResponse)
async def search_products(
    q: str = Query(..., min_length=1, description="Search query"),
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    search_term = f"%{q}%"
    query = db.query(Product).filter(
        and_(
            Product.is_active == True,
            or_(
                Product.name.ilike(search_term),
                Product.description.ilike(search_term),
            )
        )
    )

    total = query.count()
    offset = (page - 1) * page_size
    products = query.offset(offset).limit(page_size).all()

    items = []
    for p in products:
        price_val = float(p.price) if p.price is not None else 0.0
        items.append({
            "id": p.id,
            "name": p.name,
            "slug": p.slug,
            "price": price_val,
            "image_url": p.image_url,
            "category_name": p.category.name if p.category else None,
            "stock_quantity": p.stock_quantity,
            "is_active": p.is_active,
        })

    total_pages = (total + page_size - 1) // page_size if total > 0 else 0

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }


@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id, Product.is_active == True).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    price_val = float(product.price) if product.price is not None else 0.0

    return {
        "id": product.id,
        "name": product.name,
        "slug": product.slug,
        "description": product.description,
        "price": price_val,
        "image_url": product.image_url,
        "stock_quantity": product.stock_quantity,
        "is_active": product.is_active,
        "category_id": product.category_id,
        "category": {
            "id": product.category.id,
            "name": product.category.name,
            "slug": product.category.slug,
            "description": product.category.description,
        } if product.category else None,
        "created_at": product.created_at,
        "updated_at": product.updated_at,
    }


@router.get("/categories/list", response_model=List[CategoryResponse])
async def list_categories(db: Session = Depends(get_db)):
    categories = db.query(Category).all()
    return [
        {
            "id": c.id,
            "name": c.name,
            "slug": c.slug,
            "description": c.description,
        }
        for c in categories
    ]


@router.get("/categories/{category_id}", response_model=CategoryResponse)
async def get_category(category_id: int, db: Session = Depends(get_db)):
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    return {
        "id": category.id,
        "name": category.name,
        "slug": category.slug,
        "description": category.description,
    }


@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_product():
    pass


@router.put("/{product_id}")
async def update_product(product_id: int):
    pass


@router.delete("/{product_id}", response_model=MessageResponse)
async def delete_product(product_id: int):
    pass
