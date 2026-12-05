from io import BytesIO
from fastapi import HTTPException, UploadFile, status
from PIL import Image, UnidentifiedImageError

from app.config import settings
from app.models.schemas import SupportedPlantType

ALLOWED_MIME_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
}

ALLOWED_PIL_FORMATS = {"JPEG", "PNG", "WEBP"}
MOBILENET_INPUT_SIZE = (160, 160)


def validate_plant_type(plant_type: str) -> SupportedPlantType:
    """Normalize and validate the requested crop species."""
    normalized = (plant_type or "").strip().capitalize()
    if normalized not in {"Tomato", "Potato"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported plant_type. Expected 'Tomato' or 'Potato'.",
        )
    return normalized  # type: ignore[return-value]


async def validate_and_read_image(image: UploadFile) -> bytes:
    """
    Validate uploaded leaf image content type, file size, and actual image payload
    using Pillow before returning raw bytes.
    """
    if not image or not image.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An image file must be provided.",
        )

    if image.content_type and image.content_type.lower() not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported image MIME type. Allowed formats: JPEG, PNG, WEBP.",
        )

    raw_bytes = await image.read()
    if not raw_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded image file is empty.",
        )

    if len(raw_bytes) > settings.max_image_size_bytes:
        max_mb = settings.max_image_size_bytes / (1024 * 1024)
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail=f"Image exceeds maximum allowed size of {max_mb:.0f} MB.",
        )

    try:
        with Image.open(BytesIO(raw_bytes)) as img:
            img_format = (img.format or "").upper()
            img.verify()
    except (UnidentifiedImageError, OSError, SyntaxError) as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or corrupted image file. Please upload a valid JPEG, PNG, or WEBP image.",
        ) from exc

    if img_format not in ALLOWED_PIL_FORMATS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported image format '{img_format}'. Allowed formats: JPEG, PNG, WEBP.",
        )

    return raw_bytes


def prepare_mobilenetv2_image(raw_bytes: bytes) -> Image.Image:
    """
    Resize and convert an image to 224x224 RGB for MobileNetV2 inference.
    Used when transitioning from mock mode to the trained TensorFlow/Keras CNN.
    """
    with Image.open(BytesIO(raw_bytes)) as img:
        rgb_img = img.convert("RGB")
        return rgb_img.resize(MOBILENET_INPUT_SIZE, Image.Resampling.BILINEAR)
