from datetime import datetime, timezone

from sqlalchemy import DateTime, Float, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Summary(Base):
    __tablename__ = "summaries"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id"), nullable=True, index=True
    )
    is_starred: Mapped[bool] = mapped_column(default=False)
    title: Mapped[str] = mapped_column(String(255), default="Untitled")
    original_content: Mapped[str] = mapped_column(Text)
    summary_text: Mapped[str] = mapped_column(Text)
    summary_mode: Mapped[str] = mapped_column(String(50), index=True)
    keywords: Mapped[str] = mapped_column(Text, default="")
    reading_time_minutes: Mapped[float] = mapped_column(Float, default=0.0)
    sentiment_label: Mapped[str] = mapped_column(String(50), default="neutral")
    sentiment_score: Mapped[float] = mapped_column(Float, default=0.0)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        index=True,
    )

    user = relationship("User", back_populates="summaries")
