"""Verify the clinic scheduling preview liveness contract."""

import pytest
from httpx import ASGITransport, AsyncClient

from api.main import app


# Run 20c9f3c55ad8446692bd01d4cd48cff9, TASK-002, AC-002:
# Verify health returns the exact success response on the local app.
@pytest.mark.asyncio
async def test_health_returns_success() -> None:
    """Check the preview health endpoint without live integrations."""
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://preview.test",
    ) as client:
        response = await client.get("/api/health")

    if response.status_code != 200:
        pytest.fail(f"Expected health HTTP 200, got {response.status_code}")
    if response.json() != {"status": "ok"}:
        pytest.fail("Expected health response to equal {'status': 'ok'}")
