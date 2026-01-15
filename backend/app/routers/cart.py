from fastapi import APIRouter, HTTPException, status, Depends, Request, Response
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import Optional
from app.core.database import get_db
from app.schemas.common import MessageResponse
from app.schemas.cart import (
    CartItemCreate,
    CartItemUpdate,
    CartResponse,
    AddToCartResponse,
    CartMergeResponse,
)
from app.models.cart import Cart
from app.models.cart_item import CartItem
from app.models.product import Product
from app.models.user import User
import secrets

router = APIRouter(prefix="/cart", tags=["Shopping Cart"])


def get_or_create_cart(
    db: Session,
    user_id: Optional[int] = None,
    session_id: Optional[str] = None,
) -> Cart:
    cart = None
    if user_id:
        cart = db.query(Cart).filter(Cart.user_id == user_id).first()
        if not cart:
            cart = Cart(user_id=user_id)
            db.add(cart)
            db.flush()
    elif session_id:
        cart = db.query(Cart).filter(Cart.session_id == session_id).first()
        if not cart:
            cart = Cart(session_id=session_id)
            db.add(cart)
            db.flush()
    return cart


def generate_session_id() -> str:
    return secrets.token_urlsafe(32)


def get_session_id(request: Request) -> Optional[str]:
    return request.cookies.get("cart_session")


def set_session_cookie(response: Response, session_id: str) -> Response:
    response.set_cookie(
        key="cart_session",
        value=session_id,
        httponly=True,
        max_age=30 * 24 * 60 * 60,
        samesite="lax",
    )
    return response


def get_user_from_token(request: Request) -> Optional[int]:
    auth_token = request.cookies.get("access_token")
    if auth_token:
        from app.core.security import decode_token, verify_token_type
        payload = decode_token(auth_token)
        if payload and verify_token_type(payload, "access"):
            return payload.get("sub")
    return None


@router.get("", response_model=CartResponse)
async def get_cart(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    session_id = get_session_id(request)
    user_id = get_user_from_token(request)
    
    cart = None
    if user_id:
        cart = get_or_create_cart(db, user_id=user_id)
        if session_id:
            guest_cart = get_or_create_cart(db, session_id=session_id)
            if guest_cart and len(guest_cart.items) > 0:
                for item in guest_cart.items:
                    existing = db.query(CartItem).filter(
                        and_(
                            CartItem.cart_id == cart.id,
                            CartItem.product_id == item.product_id,
                        )
                    ).first()
                    
                    if existing:
                        new_qty = existing.quantity + item.quantity
                        if new_qty <= item.product.stock_quantity:
                            existing.quantity = new_qty
                    else:
                        max_qty = min(item.quantity, item.product.stock_quantity)
                        new_item = CartItem(
                            cart_id=cart.id,
                            product_id=item.product_id,
                            quantity=max_qty,
                        )
                        db.add(new_item)
                
                db.query(CartItem).filter(CartItem.cart_id == guest_cart.id).delete()
                db.flush()
                response = set_session_cookie(response, "")
    
    if not cart:
        cart = get_or_create_cart(db, session_id=session_id)
        if not session_id:
            new_sid = generate_session_id()
            cart = Cart(session_id=new_sid)
            db.add(cart)
            db.flush()
            response = set_session_cookie(response, new_sid)
    
    items = []
    total_items = 0
    for item in cart.items:
        price_val = float(item.product.price) if item.product.price else 0.0
        items.append({
            "id": item.id,
            "product_id": item.product_id,
            "quantity": item.quantity,
            "product": {
                "id": item.product.id,
                "name": item.product.name,
                "slug": item.product.slug,
                "price": price_val,
                "image_url": item.product.image_url,
                "category_name": item.product.category.name if item.product.category else None,
            },
            "created_at": item.created_at,
            "updated_at": item.updated_at,
        })
        total_items += item.quantity
    
    db.commit()
    
    return {
        "id": cart.id,
        "items": items,
        "total_items": total_items,
        "created_at": cart.created_at,
        "updated_at": cart.updated_at,
    }


@router.post("/items", response_model=AddToCartResponse)
async def add_to_cart(
    item_data: CartItemCreate,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    session_id = get_session_id(request)
    user_id = get_user_from_token(request)
    
    product = db.query(Product).filter(
        and_(
            Product.id == item_data.product_id,
            Product.is_active == True,
        )
    ).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    if product.stock_quantity < item_data.quantity:
        raise HTTPException(
            status_code=400,
            detail=f"We'd love to send you more, but we only have {product.stock_quantity} in stock!",
        )
    
    cart = get_or_create_cart(db, user_id=user_id, session_id=session_id)
    
    if not cart.session_id and not cart.user_id:
        new_sid = generate_session_id()
        cart.session_id = new_sid
        response = set_session_cookie(response, new_sid)
    
    existing = db.query(CartItem).filter(
        and_(
            CartItem.cart_id == cart.id,
            CartItem.product_id == item_data.product_id,
        )
    ).first()
    
    if existing:
        new_qty = existing.quantity + item_data.quantity
        if new_qty > product.stock_quantity:
            new_qty = product.stock_quantity
        existing.quantity = new_qty
        cart_item = existing
        message = "Great choice! We updated the quantity for you."
    else:
        cart_item = CartItem(
            cart_id=cart.id,
            product_id=item_data.product_id,
            quantity=min(item_data.quantity, product.stock_quantity),
        )
        db.add(cart_item)
        message = "Added to your cart!"
    
    db.flush()
    
    price_val = float(product.price) if product.price else 0.0
    cart_item_dict = {
        "id": cart_item.id,
        "product_id": cart_item.product_id,
        "quantity": cart_item.quantity,
        "product": {
            "id": product.id,
            "name": product.name,
            "slug": product.slug,
            "price": price_val,
            "image_url": product.image_url,
            "category_name": product.category.name if product.category else None,
        },
        "created_at": cart_item.created_at,
        "updated_at": cart_item.updated_at,
    }
    
    db.commit()
    
    return {"message": message, "cart_item": cart_item_dict}


@router.put("/items/{item_id}")
async def update_cart_item(
    item_id: int,
    item_data: CartItemUpdate,
    db: Session = Depends(get_db),
):
    cart_item = db.query(CartItem).filter(CartItem.id == item_id).first()
    if not cart_item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    
    if item_data.quantity > cart_item.product.stock_quantity:
        raise HTTPException(
            status_code=400,
            detail=f"We'd love to send you more, but we only have {cart_item.product.stock_quantity} in stock!",
        )
    
    if item_data.quantity <= 0:
        raise HTTPException(
            status_code=400,
            detail="Quantity must be at least 1.",
        )
    
    cart_item.quantity = item_data.quantity
    db.commit()
    
    return cart_item


@router.delete("/items/{item_id}", response_model=MessageResponse)
async def remove_from_cart(item_id: int, db: Session = Depends(get_db)):
    cart_item = db.query(CartItem).filter(CartItem.id == item_id).first()
    if not cart_item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    
    product_name = cart_item.product.name
    db.delete(cart_item)
    db.commit()
    
    return {"message": f"Removed {product_name} from your cart. Want to undo?"}


@router.delete("", response_model=MessageResponse)
async def clear_cart(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    session_id = get_session_id(request)
    user_id = get_user_from_token(request)
    
    cart = get_or_create_cart(db, user_id=user_id, session_id=session_id)
    if cart:
        db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
        db.commit()
    
    return {"message": "Cart cleared! Starting fresh!"}


@router.post("/merge", response_model=CartMergeResponse)
async def merge_guest_cart(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    session_id = get_session_id(request)
    user_id = get_user_from_token(request)
    
    if not user_id:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    if not session_id:
        return {"message": "Your cart is ready!", "added_items": 0, "merged": False}
    
    guest_cart = get_or_create_cart(db, session_id=session_id)
    user_cart = get_or_create_cart(db, user_id=user_id)
    
    if not guest_cart or len(guest_cart.items) == 0:
        return {"message": "Your cart is ready!", "added_items": 0, "merged": False}
    
    added_items = 0
    for item in guest_cart.items:
        existing = db.query(CartItem).filter(
            and_(
                CartItem.cart_id == user_cart.id,
                CartItem.product_id == item.product_id,
            )
        ).first()
        
        if existing:
            new_qty = max(existing.quantity, item.quantity)
            existing.quantity = min(new_qty, item.product.stock_quantity)
        else:
            max_qty = min(item.quantity, item.product.stock_quantity)
            new_item = CartItem(
                cart_id=user_cart.id,
                product_id=item.product_id,
                quantity=max_qty,
            )
            db.add(new_item)
            added_items += 1
    
    db.query(CartItem).filter(CartItem.cart_id == guest_cart.id).delete()
    db.flush()
    
    response = set_session_cookie(response, "")
    db.commit()
    
    return {
        "message": "Your cart is now saved to your account!",
        "added_items": added_items,
        "merged": True,
    }
