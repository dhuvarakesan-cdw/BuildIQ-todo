"""Serve the local clinic scheduling preview API."""

from typing import Literal

from fastapi import FastAPI, status
from pydantic import BaseModel
from pydantic_settings import BaseSettings, SettingsConfigDict


class PreviewSettings(BaseSettings):
    """Configure the local preview API."""

    model_config = SettingsConfigDict(env_prefix="CLINIC_PREVIEW_")
    docs_enabled: bool = False


class HealthResponse(BaseModel):
    """Represent the preview process health status."""

    status: Literal["ok"]


settings = PreviewSettings()
app = FastAPI(
    title="Clinic Scheduling Preview",
    docs_url="/docs" if settings.docs_enabled else None,
    redoc_url="/redoc" if settings.docs_enabled else None,
    openapi_url="/openapi.json" if settings.docs_enabled else None,
)


@app.get(
    "/api/health",
    status_code=status.HTTP_200_OK,
    response_model=HealthResponse,
    summary="Check preview API health",
    description="Check the local process without contacting any vendor.",
    tags=["health"],
)
async def health() -> HealthResponse:
    """Report liveness without accessing any external service."""
    return HealthResponse(status="ok")
