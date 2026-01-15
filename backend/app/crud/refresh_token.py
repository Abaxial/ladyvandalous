from sqlalchemy.orm import Session
from sqlalchemy import and_
from datetime import datetime
from typing import Optional
from app.models.refresh_token import RefreshToken
import secrets


def create_refresh_token(db: Session, user_id: int, device_info: Optional[str] = None, expires_delta=None) -> RefreshToken:
    if expires_delta is None:
        from datetime import timedelta
        expires_delta = timedelta(days=7)

    token_value = secrets.token_hex(32)
    expires_at = datetime.utcnow() + expires_delta

    refresh_token = RefreshToken(
        token=token_value,
        user_id=user_id,
        expires_at=expires_at,
        device_info=device_info
    )
    db.add(refresh_token)
    db.commit()
    db.refresh(refresh_token)
    return refresh_token


def get_refresh_token(db: Session, token: str) -> Optional[RefreshToken]:
    return db.query(RefreshToken).filter(and_(
        RefreshToken.token == token,
        RefreshToken.revoked == False,
        RefreshToken.expires_at > datetime.utcnow()
    )).first()


def revoke_refresh_token(db: Session, token: str) -> bool:
    refresh_token = get_refresh_token(db, token)
    if refresh_token:
        refresh_token.revoked = True
        refresh_token.revoked_at = datetime.utcnow()
        db.commit()
        return True
    return False


def revoke_all_user_tokens(db: Session, user_id: int) -> int:
    count = db.query(RefreshToken).filter(and_(
        RefreshToken.user_id == user_id,
        RefreshToken.revoked == False
    )).update({
        "revoked": True,
        "revoked_at": datetime.utcnow()
    })
    db.commit()
    return count


def cleanup_expired_tokens(db: Session):
    db.query(RefreshToken).filter(RefreshToken.expires_at < datetime.utcnow()).delete()
    db.commit()
