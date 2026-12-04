"""Verify API-only and same-origin web-host behavior."""

import json
import logging
from pathlib import Path
from uuid import UUID

import httpx
import pytest
from fastapi import APIRouter
from pydantic import ValidationError

from api.config import Environment, Settings
from api.main import app, create_app
from api.observability import LOGGER


@pytest.fixture
def anyio_backend() -> str:
    """Run ASGI requests on the application's asyncio backend."""
    return "asyncio"


@pytest.mark.anyio
async def test_health_and_api_not_found(tmp_path: Path) -> None:
    """35689b14ab1b4b35b62195a0a5260a7c TASK-001 AC-001.

    Verify the entrypoint, API-only health, and API routing semantics.
    """
    assert callable(app)
    router = APIRouter()

    @router.get("/registered")
    async def registered() -> dict[str, bool]:
        return {"registered": True}

    application = create_app(
        Settings(frontend_dist=tmp_path / "not-built"), [router],
    )
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=application),
        base_url="http://testserver",
    ) as client:
        health = await client.get("/api/health")
        assert health.status_code == 200
        assert health.json() == {"status": "ok"}
        assert (await client.get("/api/registered")).json() == {
            "registered": True,
        }
        assert (await client.get("/")).status_code == 404
        for path in ("/api", "/api/missing"):
            missing = await client.get(path)
            assert missing.status_code == 404
            assert missing.json() == {"detail": "Not Found"}


@pytest.mark.anyio
async def test_shell_and_sanitized_logs(
    tmp_path: Path, caplog: pytest.LogCaptureFixture,
) -> None:
    """35689b14ab1b4b35b62195a0a5260a7c TASK-001 AC-002.

    TASK-003 AC-006: Exercise the same-origin release smoke routes.
    Verify shell, assets, API isolation, and sanitized request correlation.
    """
    shell = "<!doctype html><title>Test shell</title>"
    (tmp_path / "index.html").write_text(shell, encoding="utf-8")
    assets = tmp_path / "assets"
    assets.mkdir()
    (assets / "app.js").write_text("export {};", encoding="utf-8")
    application = create_app(Settings(frontend_dist=tmp_path))
    caplog.set_level(logging.INFO, logger=LOGGER.name)
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=application),
        base_url="http://testserver",
    ) as client:
        entry = await client.get("/")
        confirmation = await client.get(
            "/auth/confirm", headers={"Accept": "text/html"},
        )
        assert confirmation.status_code == 200
        assert confirmation.text == shell
        deep_link = await client.request(
            "GET", "/auth/confirm/private-title?token=private-query",
            headers={
                "Authorization": "Bearer private-authorization",
                "Cookie": "session=private-cookie",
                "X-Request-ID": "private-client-id",
            },
            content="private-body",
        )
        assert entry.status_code == deep_link.status_code == 200
        assert entry.text == deep_link.text == shell
        health = await client.get("/api/health")
        assert health.status_code == 200
        assert health.json() == {"status": "ok"}
        assert (await client.get("/assets/app.js")).text == "export {};"
        assert (await client.get("/assets/missing.js")).status_code == 404
        for path in ("/api", "/api/hidden-address"):
            missing = await client.get(path)
            assert missing.status_code == 404
            assert missing.json() == {"detail": "Not Found"}

    request_id = deep_link.headers["X-Request-ID"]
    assert UUID(hex=request_id).version == 4
    assert entry.headers["X-Request-ID"] != request_id
    messages = [
        record.getMessage() for record in caplog.records
        if record.name == LOGGER.name
    ]
    records = [json.loads(message) for message in messages]
    correlated = next(
        record for record in records if record["request_id"] == request_id
    )
    assert correlated["timestamp"]
    assert correlated["environment"] == "local"
    assert correlated["route_template"] == "spa"
    assert correlated["outcome"] == "success"
    assert correlated["status"] == 200
    assert correlated["latency_ms"] >= 0
    assert not any(
        "private-" in message or "hidden-address" in message
        for message in messages
    )


@pytest.mark.parametrize(
    "environment", [Environment.HOSTED_TEST, Environment.PILOT],
)
def test_hosted_storage_has_no_local_fallback(
    environment: Environment, tmp_path: Path, monkeypatch: pytest.MonkeyPatch,
) -> None:
    """35689b14ab1b4b35b62195a0a5260a7c TASK-003 AC-005.

    Verify both hosted environments reject missing or unmounted storage.
    """
    monkeypatch.delenv("APP_DATABASE_PATH", raising=False)
    monkeypatch.delenv("APP_DATABASE_MOUNT", raising=False)

    with pytest.raises(ValidationError, match="requires absolute"):
        Settings(environment=environment)

    with pytest.raises(ValidationError, match="must be on the mounted disk"):
        Settings(
            environment=environment,
            database_path=tmp_path / "tasks.sqlite3",
            database_mount=tmp_path,
        )
