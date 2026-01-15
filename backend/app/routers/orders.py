from fastapi import APIRouter, status
from app.schemas.common import MessageResponse, PaginatedResponse

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.get("", response_model=PaginatedResponse)
async def list_orders():
    pass


@router.get("/{order_id}")
async def get_order(order_id: int):
    pass


@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_order():
    pass


@router.post("/{order_id}/cancel", response_model=MessageResponse)
async def cancel_order(order_id: int):
    pass
