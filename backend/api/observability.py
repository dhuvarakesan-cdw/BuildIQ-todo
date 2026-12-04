"""Emit structured service signals without logging request or user data."""

import json
import logging
from datetime import UTC, datetime
from enum import StrEnum
from time import perf_counter
from uuid import UUID, uuid4

from starlette.datastructures import MutableHeaders
from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from .config import Environment

REQUEST_LOG_ROUTE = "todo.route_template"
LOGGER = logging.getLogger("uvicorn.error.todo")


class Operation(StrEnum):
    """Bounded operation labels for latency and error counts."""

    READ = "read"
    WRITE = "write"


class ServiceEvent(StrEnum):
    """Allowed authentication and backup event names."""

    SIGN_IN = "sign_in"
    SIGN_OUT = "sign_out"
    ACCESS_DENIED = "access_denied"
    BACKUP = "backup"
    BACKUP_VERIFIED = "backup_verified"


class _FailureCode(StrEnum):
    """Fixed diagnostic categories for unhandled request failures."""

    TIMEOUT = "timeout"
    IO_ERROR = "io_error"
    UNEXPECTED = "unexpected"


def _emit(
    environment: Environment, request_id: UUID | None, event: str, **fields,
) -> None:
    LOGGER.info(json.dumps({
        "timestamp": datetime.now(UTC).isoformat(),
        "environment": Environment(environment).value,
        "request_id": request_id.hex if request_id is not None else None,
        "event": event,
        **fields,
    }))


def record_availability(
    environment: Environment, request_id: UUID, *, available: bool,
) -> None:
    """Emit an availability observation correlated with the health probe."""
    _emit(
        environment, request_id, "availability",
        outcome="available" if available else "unavailable",
    )


def record_operation(
    environment: Environment,
    request_id: UUID,
    operation: Operation,
    *,
    latency_ms: float,
    succeeded: bool,
) -> None:
    """Emit read or write latency and an error count for aggregation."""
    _emit(
        environment, request_id, "operation",
        operation=Operation(operation).value,
        latency_ms=round(float(latency_ms), 3),
        outcome="success" if succeeded else "error",
        error_count=int(not succeeded),
    )


def record_event(
    environment: Environment,
    event: ServiceEvent,
    *,
    succeeded: bool,
    request_id: UUID | None = None,
) -> None:
    """Emit a sanitized auth or backup outcome with no actor labels."""
    _emit(
        environment, request_id, ServiceEvent(event).value,
        outcome="success" if succeeded else "error",
    )


class RequestLogging:
    """Correlate HTTP responses and log only safe, bounded metadata."""

    def __init__(self, app: ASGIApp, environment: Environment) -> None:
        self.app = app
        self.environment = environment

    async def __call__(
        self, scope: Scope, receive: Receive, send: Send,
    ) -> None:
        """Attach a service-generated request ID before dispatching HTTP."""
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        request_id = uuid4()
        scope.setdefault("state", {})["request_id"] = request_id
        started_at = perf_counter()
        status = None
        failure_code: _FailureCode | None = None

        async def send_correlated(message: Message) -> None:
            nonlocal status
            if message["type"] == "http.response.start":
                status = message["status"]
                MutableHeaders(scope=message)["X-Request-ID"] = request_id.hex
            await send(message)

        try:
            try:
                await self.app(scope, receive, send_correlated)
            except TimeoutError:
                failure_code = _FailureCode.TIMEOUT
            except OSError:
                failure_code = _FailureCode.IO_ERROR
            except Exception:
                failure_code = _FailureCode.UNEXPECTED

            if failure_code is not None:
                if status is not None:
                    raise RuntimeError("HTTP response interrupted") from None
                response = JSONResponse(
                    {"detail": "Internal Server Error"}, status_code=500,
                )
                await response(scope, receive, send_correlated)
        finally:
            route_template = getattr(scope.get("route"), "path", None)
            is_error = (
                failure_code is not None or status is None or status >= 500
            )
            if is_error:
                outcome = "error"
            elif status >= 400:
                outcome = "rejected"
            else:
                outcome = "success"
            _emit(
                self.environment, request_id, "request",
                route_template=scope.get(REQUEST_LOG_ROUTE)
                or route_template or "unmatched",
                outcome=outcome,
                status=status,
                latency_ms=round((perf_counter() - started_at) * 1000, 3),
                error_count=int(is_error),
                failure_code=failure_code,
            )
