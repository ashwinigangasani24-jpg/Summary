from datetime import datetime
from enum import Enum
from typing import List, Optional

from pydantic import BaseModel, Field, field_validator


class SummaryMode(str, Enum):
    SHORT = "short"
    DETAILED = "detailed"
    BULLET = "bullet"
    KEY_INSIGHTS = "key_insights"


class AnalyzeRequest(BaseModel):
    content: str = Field(..., min_length=50, max_length=100_000)
    mode: SummaryMode = SummaryMode.SHORT
    title: Optional[str] = Field(None, max_length=255)
    save: bool = True

    @field_validator("content")
    @classmethod
    def strip_content(cls, v: str) -> str:
        stripped = v.strip()
        if len(stripped) < 50:
            raise ValueError("Content must be at least 50 characters after trimming.")
        return stripped


class NLPMetadata(BaseModel):
    keywords: List[str]
    reading_time_minutes: float
    word_count: int
    sentiment_label: str
    sentiment_score: float


class AnalyzeResponse(BaseModel):
    summary: str
    mode: SummaryMode
    metadata: NLPMetadata
    saved_id: Optional[int] = None
    demo_mode: bool = False


class SummaryCreate(BaseModel):
    title: str = "Untitled"
    original_content: str
    summary_text: str
    summary_mode: str
    keywords: str = ""
    reading_time_minutes: float = 0.0
    sentiment_label: str = "neutral"
    sentiment_score: float = 0.0


class SummaryResponse(BaseModel):
    id: int
    title: str
    original_content: str
    summary_text: str
    summary_mode: str
    keywords: str
    reading_time_minutes: float
    sentiment_label: str
    sentiment_score: float
    is_starred: bool = False
    created_at: datetime

    model_config = {"from_attributes": True}


class SummaryListResponse(BaseModel):
    items: List[SummaryResponse]
    total: int
    page: int
    page_size: int


class SummarySearchParams(BaseModel):
    q: Optional[str] = None
    mode: Optional[str] = None
    page: int = Field(1, ge=1)
    page_size: int = Field(10, ge=1, le=50)
    starred_only: bool = False
