import logging
from typing import Any, Optional, Tuple

from app.config import settings

logger = logging.getLogger("plantcare.ml")

# Six-class PlantVillage subset targeted by MobileNetV2
PLANTVILLAGE_CLASSES: Tuple[str, ...] = (
    "Tomato Healthy",
    "Tomato Early Blight",
    "Tomato Late Blight",
    "Potato Healthy",
    "Potato Early Blight",
    "Potato Late Blight",
)

TARGET_IMAGE_SIZE: Tuple[int, int] = (224, 224)


class ModelLoader:
    """
    Singleton model registry loaded once during FastAPI application startup.
    Avoids reloading weights on every prediction request.
    """

    def __init__(self) -> None:
        self._model: Optional[Any] = None
        self._is_mock: bool = True
        self._loaded: bool = False

    @property
    def model(self) -> Optional[Any]:
        return self._model

    @property
    def is_mock(self) -> bool:
        return self._is_mock

    @property
    def is_loaded(self) -> bool:
        return self._loaded

    def load(self) -> None:
        """
        Load the trained MobileNetV2 model once at startup when USE_MOCK_MODEL=false
        and the model artifact exists; otherwise stay in explicit mock mode.
        """
        if self._loaded:
            return

        if settings.use_mock_model:
            logger.info("USE_MOCK_MODEL=true; running PlantCare classifier in mock mode.")
            self._model = None
            self._is_mock = True
            self._loaded = True
            return

        if not settings.model_path.is_file():
            logger.warning(
                "Model artifact not found at %s; falling back to mock mode.",
                settings.model_path,
            )
            self._model = None
            self._is_mock = True
            self._loaded = True
            return

        # Future TensorFlow/Keras integration:
        # import tensorflow as tf
        # self._model = tf.keras.models.load_model(settings.model_path)
        # self._is_mock = False
        logger.info(
            "TensorFlow inference not yet enabled; keeping mock mode active for %s.",
            settings.model_path,
        )
        self._model = None
        self._is_mock = True
        self._loaded = True


model_loader = ModelLoader()
