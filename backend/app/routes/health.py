from fastapi import APIRouter

from app.models.schemas import HealthResponse

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse, summary="API Health Check")
def health_check() -> HealthResponse:
    """Return service availability status."""
    return HealthResponse(status="healthy", service="PlantCare API")
