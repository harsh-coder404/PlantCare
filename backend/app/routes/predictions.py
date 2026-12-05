from fastapi import APIRouter, File, Form, UploadFile

from app.models.schemas import PredictionResponse
from app.services.prediction_service import predict_plant_disease

router = APIRouter(tags=["Predictions"])


@router.post(
    "/predict",
    response_model=PredictionResponse,
    summary="Predict Leaf Disease",
    description=(
        "Accepts a leaf image (JPEG, PNG, or WEBP) and plant_type ('Tomato' or 'Potato') "
        "via multipart/form-data. Currently returns an explicitly labelled mock prediction "
        "(is_mock: true) until the MobileNetV2 CNN model is integrated."
    ),
)
async def predict_disease(
    image: UploadFile = File(..., description="Leaf photograph (JPEG, PNG, WEBP, max 5 MB)"),
    plant_type: str = Form(..., description="Crop species: Tomato or Potato"),
) -> PredictionResponse:
    return await predict_plant_disease(image=image, plant_type=plant_type)
