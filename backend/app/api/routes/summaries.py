from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.config import get_settings
from app.core.rate_limit import limiter
from app.models.user import User
from app.schemas.summary import (
    AnalyzeRequest,
    AnalyzeResponse,
    NLPMetadata,
    SummaryListResponse,
    SummaryResponse,
    SummarySearchParams,
)
from app.services.nlp_service import analyze_content
from app.services.openai_service import openai_service
from app.services.summary_service import generate_title, summary_repository

router = APIRouter(prefix="/summaries", tags=["Summaries"])
settings = get_settings()


@router.post("/analyze", response_model=AnalyzeResponse)
@limiter.limit(f"{settings.rate_limit_per_minute}/minute")
async def analyze_and_summarize(
    request: Request,
    payload: AnalyzeRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    nlp = analyze_content(payload.content)
    summary_text = await openai_service.summarize(payload.content, payload.mode)

    saved_id = None
    if payload.save:
        title = payload.title or generate_title(payload.content, payload.mode)
        record = summary_repository.create(
            db,
            user_id=user.id,
            title=title,
            original_content=payload.content,
            summary_text=summary_text,
            summary_mode=payload.mode.value,
            keywords=", ".join(nlp["keywords"]),
            reading_time_minutes=nlp["reading_time_minutes"],
            sentiment_label=nlp["sentiment_label"],
            sentiment_score=nlp["sentiment_score"],
        )
        saved_id = record.id

    return AnalyzeResponse(
        summary=summary_text,
        mode=payload.mode,
        metadata=NLPMetadata(**nlp),
        saved_id=saved_id,
        demo_mode=openai_service.uses_demo,
    )


@router.post("/nlp-only", response_model=NLPMetadata)
async def nlp_analysis_only(
    request: AnalyzeRequest,
    user: User = Depends(get_current_user),
):
    nlp = analyze_content(request.content)
    return NLPMetadata(**nlp)


@router.get("", response_model=SummaryListResponse)
def list_summaries(
    q: str | None = Query(None),
    mode: str | None = Query(None),
    starred_only: bool = Query(False),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    params = SummarySearchParams(q=q, mode=mode, page=page, page_size=page_size)
    params.starred_only = starred_only
    items, total = summary_repository.search(db, user.id, params)
    return SummaryListResponse(
        items=[SummaryResponse.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{summary_id}", response_model=SummaryResponse)
def get_summary(
    summary_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    record = summary_repository.get_by_id(db, summary_id, user.id)
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Summary not found.")
    return SummaryResponse.model_validate(record)


@router.patch("/{summary_id}/star", response_model=SummaryResponse)
def toggle_star(
    summary_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    record = summary_repository.toggle_star(db, summary_id, user.id)
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Summary not found.")
    return SummaryResponse.model_validate(record)


@router.delete("/{summary_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_summary(
    summary_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if not summary_repository.delete(db, summary_id, user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Summary not found.")
