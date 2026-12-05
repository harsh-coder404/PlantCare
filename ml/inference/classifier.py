"""Reusable MobileNetV2 inference module for PlantCare leaf disease classification."""

from __future__ import annotations

import json
from dataclasses import dataclass
from io import BytesIO
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import numpy as np
from PIL import Image

from training.preprocessing import IMAGE_HEIGHT, IMAGE_WIDTH, preprocess_pil_image

ML_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_MODEL_PATH = ML_ROOT / "model" / "plantcare_model.keras"
DEFAULT_CLASS_MAP_PATH = ML_ROOT / "model" / "class_names.json"

# Maps PlantVillage class folder labels -> PlantCare API display labels
CLASS_LABEL_MAPPING: Dict[str, Tuple[str, str, str]] = {
    "Tomato___healthy": ("Tomato", "Healthy", "Tomato Healthy"),
    "Tomato___Early_blight": ("Tomato", "Early Blight", "Tomato Early Blight"),
    "Tomato___Late_blight": ("Tomato", "Late Blight", "Tomato Late Blight"),
    "Potato___healthy": ("Potato", "Healthy", "Potato Healthy"),
    "Potato___Early_blight": ("Potato", "Early Blight", "Potato Early Blight"),
    "Potato___Late_blight": ("Potato", "Late Blight", "Potato Late Blight"),
}


class ModelNotReadyError(RuntimeError):
    """Raised when the trained Keras model or class mapping file is unavailable."""


@dataclass(frozen=True)
class InferenceResult:
    raw_class: str
    plant: str
    disease: str
    display_name: str
    confidence: float
    probabilities: Dict[str, float]


class PlantCareClassifier:
    """
    Loads the saved MobileNetV2 model once and serves predictions using the exact
    160x160 RGB + MobileNetV2 preprocessing used during training.
    """

    def __init__(
        self,
        model_path: Path = DEFAULT_MODEL_PATH,
        class_map_path: Path = DEFAULT_CLASS_MAP_PATH,
    ) -> None:
        self.model_path = Path(model_path)
        self.class_map_path = Path(class_map_path)
        self._model = None
        self._classes: List[str] = []
        self._loaded: bool = False

    @property
    def is_loaded(self) -> bool:
        return self._loaded and self._model is not None

    @property
    def classes(self) -> List[str]:
        return list(self._classes)

    def load(self) -> None:
        """Load the .keras model and class_names.json once at startup."""
        if self.is_loaded:
            return

        if not self.model_path.is_file():
            raise ModelNotReadyError(
                f"Trained model file not found at '{self.model_path}'. "
                "Train the MobileNetV2 model first using ml/training/train.py."
            )

        if not self.class_map_path.is_file():
            raise ModelNotReadyError(
                f"Class index mapping not found at '{self.class_map_path}'. "
                "Ensure training completed and generated class_names.json."
            )

        class_data = json.loads(self.class_map_path.read_text(encoding="utf-8"))
        classes = class_data.get("classes")
        if not isinstance(classes, list) or not classes:
            raise ModelNotReadyError(
                f"Invalid class mapping inside '{self.class_map_path}'."
            )

        import tensorflow as tf  # Imported lazily so backend startup errors stay clean if TF is absent

        self._model = tf.keras.models.load_model(self.model_path)
        self._classes = [str(c) for c in classes]
        self._loaded = True

    def predict_bytes(self, image_bytes: bytes) -> InferenceResult:
        """Decode raw image bytes, preprocess to 160x160 RGB, and predict class."""
        if not self.is_loaded:
            self.load()

        with Image.open(BytesIO(image_bytes)) as img:
            return self.predict_pil(img)

    def predict_pil(self, pil_image: Image.Image) -> InferenceResult:
        """Preprocess a PIL image (160x160 RGB + MobileNetV2) and run inference."""
        if not self.is_loaded:
            self.load()

        batch = preprocess_pil_image(pil_image)
        if batch.shape != (1, IMAGE_HEIGHT, IMAGE_WIDTH, 3):
            raise ValueError(f"Unexpected preprocessed tensor shape: {batch.shape}")

        probs = self._model.predict(batch, verbose=0)[0]
        top_idx = int(np.argmax(probs))
        raw_class = self._classes[top_idx]
        confidence = float(probs[top_idx])

        plant, disease, display_name = self._parse_class_label(raw_class)
        prob_map = {
            self._classes[i]: round(float(probs[i]), 6)
            for i in range(len(self._classes))
        }

        return InferenceResult(
            raw_class=raw_class,
            plant=plant,
            disease=disease,
            display_name=display_name,
            confidence=round(confidence, 4),
            probabilities=prob_map,
        )

    @staticmethod
    def _parse_class_label(raw_class: str) -> Tuple[str, str, str]:
        if raw_class in CLASS_LABEL_MAPPING:
            return CLASS_LABEL_MAPPING[raw_class]
        if "___" in raw_class:
            plant_part, disease_part = raw_class.split("___", 1)
            plant = plant_part.strip().capitalize()
            disease = disease_part.replace("_", " ").strip().title()
            return plant, disease, f"{plant} {disease}"
        return "Unknown", raw_class, raw_class
