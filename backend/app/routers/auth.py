from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas.common import MessageResponse, UserCreate, UserResponse, TokenResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate):
    pass


@router.post("/login", response_model=TokenResponse)
async def login():
    pass


@router.post("/logout", response_model=MessageResponse)
async def logout():
    pass


@router.post("/password-reset", response_model=MessageResponse)
async def password_reset():
    pass
