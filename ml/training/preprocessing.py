"""Shared RGB image preprocessing and training-only augmentation for MobileNetV2."""

from __future__ import annotations

from typing import Sequence, Tuple

import numpy as np
import tensorflow as tf
from PIL import Image
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

IMAGE_HEIGHT = 160
IMAGE_WIDTH = 160
IMAGE_SIZE: Tuple[int, int] = (IMAGE_HEIGHT, IMAGE_WIDTH)
INPUT_SHAPE: Tuple[int, int, int] = (IMAGE_HEIGHT, IMAGE_WIDTH, 3)


def preprocess_pil_image(pil_image: Image.Image) -> np.ndarray:
    """
    Convert a PIL image to 160x160 RGB and apply official MobileNetV2 preprocessing
    once (maps [0, 255] -> [-1, 1]). Used consistently for inference.
    """
    rgb = pil_image.convert("RGB")
    resized = rgb.resize((IMAGE_WIDTH, IMAGE_HEIGHT), Image.Resampling.BILINEAR)
    arr = np.asarray(resized, dtype=np.float32)
    batch = np.expand_dims(arr, axis=0)
    return preprocess_input(batch)


def build_augmentation_layer() -> tf.keras.Sequential:
    """
    Modest data augmentation applied ONLY to training images in [0, 255] range
    before MobileNetV2 preprocess_input.
    """
    return tf.keras.Sequential(
        [
            tf.keras.layers.RandomFlip("horizontal"),
            tf.keras.layers.RandomRotation(0.08),
            tf.keras.layers.RandomZoom(0.10),
            tf.keras.layers.RandomBrightness(0.10, value_range=(0.0, 255.0)),
        ],
        name="leaf_augmentation",
    )


def _decode_and_resize(file_path: tf.Tensor, label: tf.Tensor, num_classes: int):
    raw_bytes = tf.io.read_file(file_path)
    # decode_image handles JPEG, PNG, BMP, and GIF; expand_animations=False returns 3D tensor
    image = tf.io.decode_image(raw_bytes, channels=3, expand_animations=False)
    image.set_shape([None, None, 3])
    image = tf.image.resize(image, IMAGE_SIZE, method=tf.image.ResizeMethod.BILINEAR)
    image = tf.cast(image, tf.float32)
    one_hot_label = tf.one_hot(label, depth=num_classes, dtype=tf.float32)
    return image, one_hot_label


def build_tf_dataset(
    file_paths: Sequence[str],
    labels: Sequence[int],
    num_classes: int,
    batch_size: int = 32,
    shuffle: bool = False,
    augment: bool = False,
    seed: int = 42,
) -> tf.data.Dataset:
    """
    Build a tf.data.Dataset pipeline that decodes RGB 160x160 images, applies
    modest augmentation when `augment=True`, and applies MobileNetV2 preprocessing once.
    """
    ds = tf.data.Dataset.from_tensor_slices((list(file_paths), list(labels)))
    if shuffle:
        ds = ds.shuffle(buffer_size=len(file_paths), seed=seed, reshuffle_each_iteration=True)

    ds = ds.map(
        lambda path, lbl: _decode_and_resize(path, lbl, num_classes),
        num_parallel_calls=tf.data.AUTOTUNE,
    )
    ds = ds.batch(batch_size)

    if augment:
        aug_layer = build_augmentation_layer()
        ds = ds.map(
            lambda imgs, lbls: (aug_layer(imgs, training=True), lbls),
            num_parallel_calls=tf.data.AUTOTUNE,
        )

    # Apply official MobileNetV2 preprocessing once ([0, 255] -> [-1, 1])
    ds = ds.map(
        lambda imgs, lbls: (preprocess_input(imgs), lbls),
        num_parallel_calls=tf.data.AUTOTUNE,
    )
    return ds.prefetch(tf.data.AUTOTUNE)
