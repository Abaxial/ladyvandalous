from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from datetime import timedelta

from app.core.database import get_db
from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    verify_password,
)
from app.core.rate_limiter import rate_limiter
from app.core.dependencies import get_current_user, get_current_user_from_refresh_token
from app.core.exceptions import APIException
from app.crud import (
    get_user_by_email,
    create_user,
    authenticate_user,
    revoke_refresh_token,
    revoke_all_user_tokens,
    create_refresh_token as create_refresh_token_db,
)
from app.models.user import User
from app.schemas.common import MessageResponse, TokenResponse
from app.schemas.auth import (
    LoginRequest,
    TokenRefreshRequest,
    TokenRefreshResponse,
    PasswordResetRequest,
    PasswordResetConfirm,
    UserCreateExtended,
    UserResponseWithName,
    TokenWithNameResponse,
    AuthMessageResponse,
    PasswordStrengthRequest,
    PasswordStrengthResponse,
)
from app.core.config import settings

router = APIRouter(prefix="/auth", tags=["Authentication"])


def check_password_strength(password: str) -> PasswordStrengthResponse:
    score = 0
    feedback = []
    suggestions = []

    if len(password) >= 8:
        score += 1
    else:
        suggestions.append("Make it at least 8 characters long")

    if any(c.isupper() for c in password):
        score += 1
    else:
        suggestions.append("Add some uppercase letters")

    if any(c.islower() for c in password):
        score += 1
    else:
        suggestions.append("Add some lowercase letters")

    if any(c.isdigit() for c in password):
        score += 1
    else:
        suggestions.append("Add some numbers")

    if any(c in "!@#$%^&*()_+-=[]{}|;':\",./<>?" for c in password):
        score += 1
    else:
        suggestions.append("Add some special characters (!@#$%^&*)")

    encouraging_messages = {
        0: "Let's make that password stronger!",
        1: "Getting there! Keep going!",
        2: "Nice start! Add more to make it solid!",
        3: "Getting stronger! Almost there!",
        4: "Now that's a solid password!",
        5: "Excellent password! Very secure!",
    }

    feedback.append(encouraging_messages[score])

    return PasswordStrengthResponse(
        score=score,
        feedback=feedback[0],
        suggestions=suggestions
    )


@router.post("/register", response_model=TokenWithNameResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreateExtended, db: Session = Depends(get_db)):
    existing_user = get_user_by_email(db, user_data.email)
    if existing_user:
        raise APIException(
            status_code=status.HTTP_400_BAD_REQUEST,
            error_code="email_exists",
            message="Looks like you already have an account! Would you like to sign in instead?"
        )

    user = create_user(
        db,
        email=user_data.email,
        password=user_data.password,
        first_name=user_data.first_name,
        last_name=user_data.last_name
    )

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id)},
        expires_delta=access_token_expires
    )
    refresh_token_record = create_refresh_token_db(db, user.id, device_info=None)

    return TokenWithNameResponse(
        access_token=access_token,
        refresh_token=refresh_token_record.token,
        token_type="bearer",
        user=UserResponseWithName(
            id=user.id,
            email=user.email,
            first_name=user.first_name,
            is_active=user.is_active,
            created_at=user.created_at
        )
    )


@router.post("/login", response_model=TokenWithNameResponse)
async def login(request: LoginRequest, db: Session = Depends(get_db)):
    is_locked, remaining = rate_limiter.record_attempt(request.email)

    if is_locked:
        lockout_seconds = rate_limiter.get_lockout_remaining(request.email)
        raise APIException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            error_code="account_locked",
            message=f"Too many failed attempts. Please try again in {lockout_seconds} seconds or reset your password."
        )

    user = authenticate_user(db, request.email, request.password)

    if not user:
        raise APIException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            error_code="invalid_credentials",
            message="Those details don't match our records. Want to reset your password?"
        )

    if not user.is_active:
        raise APIException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            error_code="account_inactive",
            message="This account has been deactivated. Please contact support."
        )

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id)},
        expires_delta=access_token_expires
    )
    refresh_token_record = create_refresh_token_db(db, user.id, device_info=None)

    first_name = user.first_name or user.email.split("@")[0]

    return TokenWithNameResponse(
        access_token=access_token,
        refresh_token=refresh_token_record.token,
        token_type="bearer",
        user=UserResponseWithName(
            id=user.id,
            email=user.email,
            first_name=first_name,
            is_active=user.is_active,
            created_at=user.created_at
        )
    )


@router.post("/logout", response_model=MessageResponse)
async def logout(
    request: Request,
    refresh_token: str | None = None,
    all_devices: bool = False,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if all_devices:
        revoked_count = revoke_all_user_tokens(db, current_user.id)
    elif refresh_token:
        revoke_refresh_token(db, refresh_token)

    return MessageResponse(message="See you soon! Your cart will be waiting.")


@router.post("/refresh", response_model=TokenRefreshResponse)
async def refresh_token(request: TokenRefreshRequest, db: Session = Depends(get_db)):
    user = get_current_user_from_refresh_token(request.refresh_token, db)

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id)},
        expires_delta=access_token_expires
    )

    return TokenRefreshResponse(access_token=access_token)


@router.post("/password-reset/request", response_model=MessageResponse)
async def request_password_reset(request: PasswordResetRequest, db: Session = Depends(get_db)):
    from app.core.security import create_password_reset_token

    user = get_user_by_email(db, request.email)

    if user:
        reset_token = create_password_reset_token(user.email)
        print(f"Password reset token for {user.email}: {reset_token}")

    return MessageResponse(message="Check your inbox! We've sent you a reset link.")


@router.post("/password-reset/confirm", response_model=MessageResponse)
async def confirm_password_reset(request: PasswordResetConfirm, db: Session = Depends(get_db)):
    from app.core.security import decode_password_reset_token
    from app.crud import revoke_all_user_tokens

    email = decode_password_reset_token(request.token)

    if not email:
        raise APIException(
            status_code=status.HTTP_400_BAD_REQUEST,
            error_code="expired_token",
            message="This link has expired. No worries, we can send you a fresh one!"
        )

    user = get_user_by_email(db, email)
    if not user:
        raise APIException(
            status_code=status.HTTP_400_BAD_REQUEST,
            error_code="invalid_token",
            message="This link has expired. No worries, we can send you a fresh one!"
        )

    user.hashed_password = hash_password(request.new_password)
    revoke_all_user_tokens(db, user.id)
    db.commit()

    return MessageResponse(message="Password updated! You're all set to sign in.")


@router.get("/me", response_model=UserResponseWithName)
async def get_me(current_user: User = Depends(get_current_user)):
    return UserResponseWithName(
        id=current_user.id,
        email=current_user.email,
        first_name=current_user.first_name,
        is_active=current_user.is_active,
        created_at=current_user.created_at
    )


@router.post("/password-strength", response_model=PasswordStrengthResponse)
async def check_password(request: PasswordStrengthRequest):
    return check_password_strength(request.password)


@router.get("/verify", response_model=UserResponseWithName)
async def verify_token(current_user: User = Depends(get_current_user)):
    return UserResponseWithName(
        id=current_user.id,
        email=current_user.email,
        first_name=current_user.first_name,
        is_active=current_user.is_active,
        created_at=current_user.created_at
    )
