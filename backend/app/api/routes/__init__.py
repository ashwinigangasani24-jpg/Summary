from app.api.routes.auth import router as auth_router
from app.api.routes.health import router as health_router
from app.api.routes.summaries import router as summaries_router

__all__ = ["auth_router", "health_router", "summaries_router"]
