from typing import Optional

from sqlalchemy.orm import Session

from app.models.user import User


class UserRepository:
    def get_by_login_id(self, db: Session, login_id: str) -> Optional[User]:
        return db.query(User).filter(User.login_id == login_id).first()

    def get_by_id(self, db: Session, user_id: int) -> Optional[User]:
        return db.query(User).filter(User.id == user_id).first()

    def create(
        self, db: Session, login_id: str, display_name: str = ""
    ) -> User:
        user = User(
            login_id=login_id,
            display_name=display_name or login_id,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        return user


user_repository = UserRepository()
