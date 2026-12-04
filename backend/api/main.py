"""Expose the ASGI app; run with `python -m api.main` from backend."""

from collections.abc import Iterable
from os import environ
from typing import Literal

import uvicorn
from fastapi import APIRouter, FastAPI, Request
from fastapi.exception_handlers import http_exception_handler
from pydantic import BaseModel
from starlette import status
from starlette.exceptions import HTTPException
from starlette.responses import JSONResponse, Response
from starlette.staticfiles import StaticFiles

from .config import Settings
from .observability import (
    REQUEST_LOG_ROUTE,
    RequestLogging,
    record_availability,
)


class HealthResponse(BaseModel):
    """Public process-health response without dependency or user details."""

    status: Literal["ok"] = "ok"


def create_app(
    settings: Settings | None = None,
    feature_routers: Iterable[APIRouter] = (),
) -> FastAPI:
    """Configure the app and register any feature routers beneath /api."""
    settings = settings or Settings()
    application = FastAPI(
        docs_url="/docs" if settings.docs_enabled else None,
        redoc_url=None,
        openapi_url="/openapi.json" if settings.docs_enabled else None,
    )
    application.state.settings = settings
    application.add_middleware(
        RequestLogging, environment=settings.environment,
    )
    api_router = APIRouter(prefix="/api")

    @api_router.get(
        "/health",
        response_model=HealthResponse,
        status_code=status.HTTP_200_OK,
        summary="Check process health",
        description="Check API process liveness without probing dependencies.",
        tags=["health"],
    )
    async def health(request: Request) -> HealthResponse:
        """Return an operational signal for the service process."""
        record_availability(
            settings.environment, request.state.request_id, available=True,
        )
        return HealthResponse()

    for router in feature_routers:
        api_router.include_router(router)
    application.include_router(api_router)

    dist = settings.frontend_dist
    if dist.joinpath("index.html").is_file():
        static = StaticFiles(directory=dist)

        @application.exception_handler(404)
        async def web_fallback(
            request: Request, exc: HTTPException,
        ) -> Response:
            path = request.scope["path"]
            if (
                "endpoint" in request.scope
                or request.method not in {"GET", "HEAD"}
                or path == "/api"
                or path.startswith("/api/")
            ):
                return await http_exception_handler(request, exc)

            if path != "/":
                try:
                    response = await static.get_response(
                        static.get_path(request.scope), request.scope,
                    )
                except HTTPException as static_error:
                    if static_error.status_code != 404:
                        return JSONResponse(
                            {"detail": "Static file unavailable"},
                            status_code=static_error.status_code,
                        )
                else:
                    request.scope[REQUEST_LOG_ROUTE] = "static"
                    return response

            html_navigation = "text/html" in request.headers.get("accept", "")
            filename = path.rsplit("/", 1)[-1]
            if (
                path == "/assets" or path.startswith("/assets/")
                or ("." in filename and not html_navigation)
            ):
                return await http_exception_handler(request, exc)

            request.scope[REQUEST_LOG_ROUTE] = "spa"
            return await static.get_response("index.html", request.scope)

    return application


app = create_app()


if __name__ == "__main__":
    uvicorn.run(
        app,
        host=environ.get("HOST", "127.0.0.1"),
        port=int(environ.get("PORT", "8000")),
        access_log=False,
    )
