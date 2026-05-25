from typing import List, Optional, Tuple

from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.models.summary import Summary
from app.schemas.summary import SummaryMode, SummarySearchParams


class SummaryRepository:
    def create(
        self,
        db: Session,
        *,
        user_id: int,
        title: str,
        original_content: str,
        summary_text: str,
        summary_mode: str,
        keywords: str,
        reading_time_minutes: float,
        sentiment_label: str,
        sentiment_score: float,
    ) -> Summary:
        record = Summary(
            user_id=user_id,
            title=title,
            original_content=original_content,
            summary_text=summary_text,
            summary_mode=summary_mode,
            keywords=keywords,
            reading_time_minutes=reading_time_minutes,
            sentiment_label=sentiment_label,
            sentiment_score=sentiment_score,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        return record

    def get_by_id(
        self, db: Session, summary_id: int, user_id: int
    ) -> Optional[Summary]:
        return (
            db.query(Summary)
            .filter(Summary.id == summary_id, Summary.user_id == user_id)
            .first()
        )

    def search(
        self, db: Session, user_id: int, params: SummarySearchParams
    ) -> Tuple[List[Summary], int]:
        query = db.query(Summary).filter(Summary.user_id == user_id)

        if params.q:
            term = f"%{params.q}%"
            query = query.filter(
                or_(
                    Summary.title.ilike(term),
                    Summary.summary_text.ilike(term),
                    Summary.original_content.ilike(term),
                    Summary.keywords.ilike(term),
                )
            )

        if params.mode:
            query = query.filter(Summary.summary_mode == params.mode)

        if getattr(params, "starred_only", False):
            query = query.filter(Summary.is_starred.is_(True))

        total = query.count()
        offset = (params.page - 1) * params.page_size
        items = (
            query.order_by(Summary.created_at.desc())
            .offset(offset)
            .limit(params.page_size)
            .all()
        )
        return items, total

    def delete(self, db: Session, summary_id: int, user_id: int) -> bool:
        record = self.get_by_id(db, summary_id, user_id)
        if not record:
            return False
        db.delete(record)
        db.commit()
        return True

    def toggle_star(
        self, db: Session, summary_id: int, user_id: int
    ) -> Optional[Summary]:
        record = self.get_by_id(db, summary_id, user_id)
        if not record:
            return None
        record.is_starred = not record.is_starred
        db.commit()
        db.refresh(record)
        return record

    def user_stats(self, db: Session, user_id: int) -> dict:
        total = (
            db.query(func.count(Summary.id))
            .filter(Summary.user_id == user_id)
            .scalar()
            or 0
        )
        starred = (
            db.query(func.count(Summary.id))
            .filter(Summary.user_id == user_id, Summary.is_starred.is_(True))
            .scalar()
            or 0
        )
        modes = (
            db.query(Summary.summary_mode)
            .filter(Summary.user_id == user_id)
            .distinct()
            .all()
        )
        return {
            "total_summaries": total,
            "starred_count": starred,
            "modes_used": [m[0] for m in modes],
        }


summary_repository = SummaryRepository()


def generate_title(content: str, mode: SummaryMode) -> str:
    preview = content[:60].replace("\n", " ").strip()
    if len(content) > 60:
        preview += "..."
    return f"{mode.value.replace('_', ' ').title()} — {preview}"
