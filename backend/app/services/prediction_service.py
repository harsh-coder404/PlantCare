import json
from functools import lru_cache
from typing import Dict, List

from fastapi import UploadFile

from app.config import settings
from app.ml.classifier import classifier
from app.models.schemas import DiseaseInfo, PredictionResponse
from app.services.image_service import validate_and_read_image, validate_plant_type


@lru_cache(maxsize=1)
def _load_diseases() -> List[DiseaseInfo]:
    raw_text = settings.diseases_data_path.read_text(encoding="utf-8")
    items = json.loads(raw_text)
    return [DiseaseInfo(**item) for item in items]


def get_all_diseases() -> List[DiseaseInfo]:
    """Return the six supported Tomato & Potato disease classes."""
    return _load_diseases()


def _get_disease_lookup() -> Dict[str, DiseaseInfo]:
    return {item.name.lower(): item for item in _load_diseases()}


async def predict_plant_disease(
    image: UploadFile, plant_type: str
) -> PredictionResponse:
    """
    Validate request inputs, run classification (mock or MobileNetV2), and enrich
    the prediction with disease guidance from the reference catalog.
    """
    validated_plant = validate_plant_type(plant_type)
    image_bytes = await validate_and_read_image(image)

    clf_output = classifier.predict(image_bytes=image_bytes, plant_type=validated_plant)

    lookup = _get_disease_lookup()
    disease_meta = lookup.get(clf_output.predicted_class.lower())

    if disease_meta is None:
        return PredictionResponse(
            plant=clf_output.plant,
            disease=clf_output.disease,
            confidence=clf_output.confidence,
            description="Classification completed; no supplemental pathology notes found.",
            symptoms=[],
            prevention=[],
            is_mock=clf_output.is_mock,
        )

    return PredictionResponse(
        plant=clf_output.plant,
        disease=clf_output.disease,
        confidence=clf_output.confidence,
        description=disease_meta.description,
        symptoms=disease_meta.symptoms,
        prevention=disease_meta.prevention,
        is_mock=clf_output.is_mock,
    )
