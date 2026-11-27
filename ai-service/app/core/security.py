import secrets
from fastapi import Header, HTTPException, status
from app.core.config import get_settings


async def verify_internal_secret(
    x_ai_service_secret: str | None = Header(default=None, alias="X-AI-Service-Secret")
) -> None:
    settings = get_settings()
    expected = settings.AI_SERVICE_SECRET
    if not expected:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="AI_SERVICE_SECRET is not configured on AI service.",
        )
    if not x_ai_service_secret or not secrets.compare_digest(x_ai_service_secret, expected):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unauthorized internal service request.",
        )
