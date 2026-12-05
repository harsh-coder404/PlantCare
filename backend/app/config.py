import os
from dataclasses import dataclass
from pathlib import Path
from typing import List


def _load_env_file(env_path: Path) -> None:
    """Populate os.environ from a local .env file without external dependencies."""
    if not env_path.is_file():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())


BASE_DIR = Path(__file__).resolve().parent.parent
_load_env_file(BASE_DIR / ".env")


@dataclass(frozen=True)
class Settings:
    app_name: str
    app_version: str
    api_prefix: str
    allowed_origins: List[str]
    max_image_size_bytes: int
    use_mock_model: bool
    model_path: Path
    diseases_data_path: Path


def get_settings() -> Settings:
    raw_origins = os.getenv(
        "ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    )
    origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
    max_mb = float(os.getenv("MAX_IMAGE_SIZE_MB", "5"))
    use_mock = os.getenv("USE_MOCK_MODEL", "true").lower() in {"1", "true", "yes"}
    model_rel_path = os.getenv(
        "MODEL_PATH", "app/ml/weights/plantcare_mobilenetv2.keras"
    )

    return Settings(
        app_name=os.getenv("APP_NAME", "PlantCare API"),
        app_version=os.getenv("APP_VERSION", "1.0.0"),
        api_prefix=os.getenv("API_PREFIX", "/api"),
        allowed_origins=origins,
        max_image_size_bytes=int(max_mb * 1024 * 1024),
        use_mock_model=use_mock,
        model_path=BASE_DIR / model_rel_path,
        diseases_data_path=BASE_DIR / "app" / "data" / "diseases.json",
    )


settings = get_settings()
