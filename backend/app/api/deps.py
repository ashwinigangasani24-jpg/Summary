from typing import Optional

from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.user_service import user_repository

__all__ = ["get_db", "get_current_user", "get_optional_user"]


def get_current_user(
    x_login_id: str = Header(..., alias="X-Login-Id"),
    db: Session = Depends(get_db),
):
    login_id = x_login_id.strip().lower()
    user = user_repository.get_by_login_id(db, login_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid login ID. Please sign in again.",
        )
    return user


def get_optional_user(
    x_login_id: Optional[str] = Header(None, alias="X-Login-Id"),
    db: Session = Depends(get_db),
):
    if not x_login_id:
        return None
    return user_repository.get_by_login_id(db, x_login_id.strip().lower())
