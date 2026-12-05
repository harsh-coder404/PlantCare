from fastapi import HTTPException, status

from app.ml.model_loader import ModelLoader, model_loader
from app.models.schemas import ClassifierOutput, SupportedPlantType


class PlantDiseaseClassifier:
    """
    Delegates leaf disease classification to the startup-loaded MobileNetV2 model.
    Enforces model readiness and crop-type compatibility without mock fallbacks.
    """

    def __init__(self, loader: ModelLoader = model_loader) -> None:
        self._loader = loader

    def predict(
        self, image_bytes: bytes, plant_type: SupportedPlantType
    ) -> ClassifierOutput:
        if not self._loader.is_ready:
            self._loader.load()

        if not self._loader.is_ready or self._loader.classifier is None:
            detail = (
                self._loader.load_error
                or "Trained CNN model is not available. Train the model before calling /api/predict."
            )
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=detail,
            )

        result = self._loader.classifier.predict_bytes(image_bytes)

        if result.plant != plant_type:
            raise HTTPException(
                status_code=422,
                detail=(
                    f"Plant type mismatch: selected '{plant_type}', but the uploaded leaf "
                    f"was classified as '{result.display_name}' ({result.confidence * 100:.1f}% confidence). "
                    "Please verify the selected plant or upload a matching leaf image."
                ),
            )

        return ClassifierOutput(
            plant=result.plant,  # type: ignore[arg-type]
            disease=result.disease,
            confidence=result.confidence,
            predicted_class=result.display_name,
            is_mock=False,
            model_name="mobilenetv2-plantvillage-160",
        )


classifier = PlantDiseaseClassifier()
