import logging
import sys
from typing import Optional

from app.config import settings

logger = logging.getLogger("plantcare.ml")

# Ensure ml/ package (training.preprocessing, inference.classifier) is importable
ml_root_str = str(settings.ml_root)
if ml_root_str not in sys.path:
    sys.path.insert(0, ml_root_str)

from inference.classifier import ModelNotReadyError, PlantCareClassifier  # noqa: E402


class ModelLoader:
    """
    Singleton model registry loaded once during FastAPI application startup.
    Never falls back silently to mock predictions when the trained model is missing.
    """

    def __init__(self) -> None:
        self._classifier: Optional[PlantCareClassifier] = None
        self._load_error: Optional[str] = None

    @property
    def classifier(self) -> Optional[PlantCareClassifier]:
        return self._classifier

    @property
    def is_ready(self) -> bool:
        return self._classifier is not None and self._classifier.is_loaded

    @property
    def load_error(self) -> Optional[str]:
        return self._load_error

    def load(self) -> None:
        """Load the trained MobileNetV2 model and class map once at startup."""
        if self.is_ready:
            return

        candidate = PlantCareClassifier(
            model_path=settings.model_path,
            class_map_path=settings.class_map_path,
        )
        try:
            candidate.load()
            self._classifier = candidate
            self._load_error = None
            logger.info(
                "Loaded MobileNetV2 model from %s (%d classes).",
                settings.model_path,
                len(candidate.classes),
            )
        except ModelNotReadyError as exc:
            self._classifier = None
            self._load_error = str(exc)
            logger.warning("Trained CNN model is not available: %s", exc)
        except Exception as exc:
            self._classifier = None
            self._load_error = f"Failed to load trained CNN model: {exc}"
            logger.exception("Unexpected error while loading MobileNetV2 model.")


model_loader = ModelLoader()
