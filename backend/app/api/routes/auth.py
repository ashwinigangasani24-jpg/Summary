from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.schemas.auth import (
    AuthLoginRequest,
    AuthRegisterRequest,
    UserResponse,
    UserStatsResponse,
)
from app.services.summary_service import summary_repository
from app.services.user_service import user_repository

router = APIRouter(prefix="/auth", tags=["Auth"])


def _user_response(user: User) -> UserResponse:
    return UserResponse(
        id=user.id,
        login_id=user.login_id,
        display_name=user.display_name,
        created_at=user.created_at.isoformat(),
    )


@router.post("/register", response_model=UserResponse)
def register(request: AuthRegisterRequest, db: Session = Depends(get_db)):
    existing = user_repository.get_by_login_id(db, request.login_id)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Login ID '{request.login_id}' is already taken. Try another.",
        )
    user = user_repository.create(
        db,
        login_id=request.login_id,
        display_name=request.display_name or request.login_id,
    )
    return _user_response(user)


@router.post("/login", response_model=UserResponse)
def login(request: AuthLoginRequest, db: Session = Depends(get_db)):
    user = user_repository.get_by_login_id(db, request.login_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Login ID not found. Create an account first.",
        )
    return _user_response(user)


@router.get("/me", response_model=UserResponse)
def get_me(user: User = Depends(get_current_user)):
    return _user_response(user)


@router.get("/stats", response_model=UserStatsResponse)
def get_stats(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return summary_repository.user_stats(db, user.id)
