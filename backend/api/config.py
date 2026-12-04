"""Load service settings without silently using local storage on Render."""

from enum import StrEnum
from pathlib import Path

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parents[1]


class Environment(StrEnum):
    """Fixed environment labels for configuration and observability."""

    LOCAL = "local"
    HOSTED_TEST = "hosted-test"
    PILOT = "pilot"


class Settings(BaseSettings):
    """Read APP_* settings and the Render platform's RENDER flag."""

    model_config = SettingsConfigDict(
        env_prefix="APP_", hide_input_in_errors=True,
    )

    environment: Environment = Environment.LOCAL
    render: bool = Field(default=False, validation_alias="RENDER")
    database_path: Path | None = None
    database_mount: Path | None = None
    frontend_dist: Path = BACKEND_ROOT.parent / "frontend" / "dist"
    docs_enabled: bool = False

    @model_validator(mode="after")
    def validate_storage(self) -> "Settings":
        """Require an explicit database on a mounted disk when hosted."""
        if self.environment == Environment.LOCAL:
            if self.render:
                raise ValueError("Set APP_ENVIRONMENT for a Render service.")
            if self.database_path is None:
                self.database_path = BACKEND_ROOT / "data" / "tasks.sqlite3"
            return self

        path = self.database_path
        mount = self.database_mount
        if (
            path is None or not path.is_absolute()
            or mount is None or not mount.is_absolute()
        ):
            raise ValueError(
                "Hosted storage requires absolute APP_DATABASE_PATH and "
                "APP_DATABASE_MOUNT values."
            )

        resolved_path = path.resolve()
        resolved_mount = mount.resolve()
        if (
            resolved_mount == Path(resolved_mount.anchor)
            or not resolved_mount.is_mount()
            or resolved_mount not in resolved_path.parents
            or resolved_path.is_dir()
        ):
            raise ValueError("The database must be on the mounted disk.")

        self.database_mount = resolved_mount
        self.database_path = resolved_path
        return self
