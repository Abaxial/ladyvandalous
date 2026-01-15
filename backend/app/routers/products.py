from fastapi import APIRouter, HTTPException, status
from app.schemas.common import MessageResponse, PaginatedResponse

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("", response_model=PaginatedResponse)
async def list_products(page: int = 1, page_size: int = 20):
    pass


@router.get("/{product_id}")
async def get_product(product_id: int):
    pass


@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_product():
    pass


@router.put("/{product_id}")
async def update_product(product_id: int):
    pass


@router.delete("/{product_id}", response_model=MessageResponse)
async def delete_product(product_id: int):
    pass
