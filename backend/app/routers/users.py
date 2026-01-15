from fastapi import APIRouter
from app.schemas.common import MessageResponse, PaginatedResponse, UserResponse

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserResponse)
async def get_current_user():
    pass


@router.put("/me", response_model=UserResponse)
async def update_current_user():
    pass


@router.get("/me/orders", response_model=PaginatedResponse)
async def get_user_orders():
    pass


@router.get("/me/wishlist")
async def get_wishlist():
    pass


@router.post("/me/wishlist/{product_id}", response_model=MessageResponse)
async def add_to_wishlist(product_id: int):
    pass


@router.delete("/me/wishlist/{product_id}", response_model=MessageResponse)
async def remove_from_wishlist(product_id: int):
    pass
