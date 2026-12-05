import hashlib
from typing import Dict, List

from app.ml.model_loader import ModelLoader, PLANTVILLAGE_CLASSES, model_loader
from app.models.schemas import ClassifierOutput, SupportedPlantType
from app.services.image_service import prepare_mobilenetv2_image

PLANT_CLASS_MAP: Dict[SupportedPlantType, List[str]] = {
    "Tomato": [c for c in PLANTVILLAGE_CLASSES if c.startswith("Tomato ")],
    "Potato": [c for c in PLANTVILLAGE_CLASSES if c.startswith("Potato ")],
}


class PlantDiseaseClassifier:
    """
    Encapsulates leaf disease inference.
    Currently uses deterministic mock classification; structured to swap in
    MobileNetV2 inference without modifying API routes or response schemas.
    """

    def __init__(self, loader: ModelLoader = model_loader) -> None:
        self._loader = loader

    def predict(
        self, image_bytes: bytes, plant_type: SupportedPlantType
    ) -> ClassifierOutput:
        if not self._loader.is_loaded:
            self._loader.load()

        # Prepare standardized 224x224 RGB image (validates full decode pipeline)
        resized_rgb_image = prepare_mobilenetv2_image(image_bytes)

        if self._loader.is_mock or self._loader.model is None:
            return self._predict_mock(image_bytes, plant_type)

        return self._predict_mobilenetv2(resized_rgb_image, plant_type)

    def _predict_mock(
        self, image_bytes: bytes, plant_type: SupportedPlantType
    ) -> ClassifierOutput:
        """
        Deterministic mock prediction seeded by image digest so identical uploads
        produce stable results while clearly flagging `is_mock=True`.
        """
        digest = hashlib.sha256(image_bytes).digest()
        candidates = PLANT_CLASS_MAP[plant_type]
        selected_class = candidates[digest[0] % len(candidates)]
        disease_label = selected_class.replace(f"{plant_type} ", "", 1)

        # Realistic confidence range [0.870, 0.969]
        confidence = round(0.87 + (digest[1] % 100) / 1000.0, 3)

        return ClassifierOutput(
            plant=plant_type,
            disease=disease_label,
            confidence=confidence,
            predicted_class=selected_class,
            is_mock=True,
            model_name="mock-placeholder",
        )

    def _predict_mobilenetv2(
        self, resized_rgb_image, plant_type: SupportedPlantType
    ) -> ClassifierOutput:
        """
        Placeholder for future MobileNetV2 TensorFlow/Keras inference:
          import numpy as np
          from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

          img_array = np.asarray(resized_rgb_image, dtype=np.float32)
          batch = np.expand_dims(img_array, axis=0)
          preprocessed = preprocess_input(batch)
          probabilities = self._loader.model.predict(preprocessed, verbose=0)[0]
          class_idx = int(np.argmax(probabilities))
          predicted_class = PLANTVILLAGE_CLASSES[class_idx]
          confidence = float(probabilities[class_idx])
          plant, disease = predicted_class.split(" ", 1)
          return ClassifierOutput(
              plant=plant,
              disease=disease,
              confidence=round(confidence, 4),
              predicted_class=predicted_class,
              is_mock=False,
              model_name="mobilenetv2-plantvillage",
          )
        """
        raise RuntimeError("MobileNetV2 inference is not enabled yet.")


classifier = PlantDiseaseClassifier()
