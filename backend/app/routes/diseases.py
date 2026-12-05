from fastapi import APIRouter

from app.models.schemas import DiseasesListResponse
from app.services.prediction_service import get_all_diseases

router = APIRouter(tags=["Diseases"])


@router.get(
    "/diseases",
    response_model=DiseasesListResponse,
    summary="List Supported Plant Diseases",
)
def list_diseases() -> DiseasesListResponse:
    """Return the six supported Tomato and Potato plant health classifications."""
    diseases = get_all_diseases()
    return DiseasesListResponse(total=len(diseases), diseases=diseases)
