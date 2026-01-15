from fastapi import APIRouter
from app.schemas.common import MessageResponse

router = APIRouter(prefix="/cart", tags=["Shopping Cart"])


@router.get("")
async def get_cart():
    pass


@router.post("/items")
async def add_to_cart():
    pass


@router.put("/items/{item_id}")
async def update_cart_item(item_id: int):
    pass


@router.delete("/items/{item_id}", response_model=MessageResponse)
async def remove_from_cart(item_id: int):
    pass


@router.delete("", response_model=MessageResponse)
async def clear_cart():
    pass
