from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.ml.model_loader import model_loader
from app.routes import diseases, health, predictions

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Load ML model registry once on startup (mock mode or trained MobileNetV2)
    model_loader.load()
    yield


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description=(
            "Lightweight FastAPI backend for PlantCare plant disease detection. "
            "Provides health checks, supported disease catalog, and leaf image prediction "
            "structured for future MobileNetV2 integration."
        ),
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(health.router, prefix=settings.api_prefix)
    app.include_router(diseases.router, prefix=settings.api_prefix)
    app.include_router(predictions.router, prefix=settings.api_prefix)

    return app


app = create_app()
