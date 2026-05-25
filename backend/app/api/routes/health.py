from fastapi import APIRouter

from app.config import get_settings

router = APIRouter(tags=["Health"])
settings = get_settings()


@router.get("/health")
async def health_check():
    from app.services.openai_service import openai_service

    return {
        "status": "healthy",
        "app": settings.app_name,
        "openai_configured": bool(settings.openai_api_key),
        "demo_mode": openai_service.uses_demo,
    }
