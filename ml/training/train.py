"""Training pipeline for PlantCare using MobileNetV2 transfer learning (160x160 RGB)."""

from __future__ import annotations

import argparse
import json
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any, Dict, List

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import tensorflow as tf

from training.dataset_utils import (
    DEFAULT_DATASET_DIR,
    EXPECTED_CLASSES,
    ML_ROOT,
    create_stratified_splits,
    validate_dataset,
)
from training.preprocessing import INPUT_SHAPE, build_tf_dataset

DEFAULT_MODEL_PATH = ML_ROOT / "model" / "plantcare_model.keras"
DEFAULT_CLASS_MAP_PATH = ML_ROOT / "model" / "class_names.json"
DEFAULT_RESULTS_DIR = ML_ROOT / "results"


@dataclass
class TrainingConfig:
    dataset_dir: Path = DEFAULT_DATASET_DIR
    model_path: Path = DEFAULT_MODEL_PATH
    class_map_path: Path = DEFAULT_CLASS_MAP_PATH
    results_dir: Path = DEFAULT_RESULTS_DIR
    epochs: int = 20
    batch_size: int = 32
    learning_rate: float = 1e-3
    dropout_rate: float = 0.2
    early_stopping_patience: int = 5
    seed: int = 42
    fine_tune: bool = False
    fine_tune_epochs: int = 10
    fine_tune_lr: float = 1e-5
    fine_tune_at_layer: int = 100


def build_mobilenetv2_model(
    num_classes: int,
    dropout_rate: float = 0.2,
    learning_rate: float = 1e-3,
) -> tuple[tf.keras.Model, tf.keras.Model]:
    """
    Build the Keras Functional API model following Gulati (2022):
    Input (160x160x3) -> Frozen MobileNetV2 -> GlobalAveragePooling2D -> Dropout(0.2) -> Dense(6, softmax)
    """
    inputs = tf.keras.Input(shape=INPUT_SHAPE, name="leaf_image")
    base_model = tf.keras.applications.MobileNetV2(
        input_shape=INPUT_SHAPE,
        include_top=False,
        weights="imagenet",
    )
    base_model.trainable = False

    # Keep BatchNorm layers in inference mode while the base model is frozen
    x = base_model(inputs, training=False)
    x = tf.keras.layers.GlobalAveragePooling2D(name="global_average_pooling")(x)
    x = tf.keras.layers.Dropout(dropout_rate, name="dropout")(x)
    outputs = tf.keras.layers.Dense(
        num_classes, activation="softmax", name="classifier_head"
    )(x)

    model = tf.keras.Model(inputs=inputs, outputs=outputs, name="plantcare_mobilenetv2")
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=learning_rate),
        loss=tf.keras.losses.CategoricalCrossentropy(),
        metrics=["accuracy"],
    )
    return model, base_model


def save_class_mapping(
    class_names: List[str], output_path: Path
) -> Dict[str, Any]:
    payload = {
        "classes": list(class_names),
        "index_to_class": {str(idx): name for idx, name in enumerate(class_names)},
        "class_to_index": {name: idx for idx, name in enumerate(class_names)},
        "input_size": [INPUT_SHAPE[0], INPUT_SHAPE[1]],
    }
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload


def save_training_plots(history_dict: Dict[str, List[float]], output_path: Path) -> None:
    epochs_range = range(1, len(history_dict.get("accuracy", [])) + 1)
    fig, (ax_acc, ax_loss) = plt.subplots(1, 2, figsize=(12, 5), dpi=150)

    ax_acc.plot(epochs_range, history_dict["accuracy"], label="Training Accuracy", marker="o")
    ax_acc.plot(
        epochs_range, history_dict["val_accuracy"], label="Validation Accuracy", marker="o"
    )
    ax_acc.set_title("Training & Validation Accuracy")
    ax_acc.set_xlabel("Epoch")
    ax_acc.set_ylabel("Accuracy")
    ax_acc.legend(loc="lower right")
    ax_acc.grid(True, alpha=0.3)

    ax_loss.plot(epochs_range, history_dict["loss"], label="Training Loss", marker="o")
    ax_loss.plot(epochs_range, history_dict["val_loss"], label="Validation Loss", marker="o")
    ax_loss.set_title("Training & Validation Loss")
    ax_loss.set_xlabel("Epoch")
    ax_loss.set_ylabel("Categorical Cross-Entropy Loss")
    ax_loss.legend(loc="upper right")
    ax_loss.grid(True, alpha=0.3)

    plt.tight_layout()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    plt.savefig(output_path)
    plt.close(fig)


def merge_histories(
    base_history: Dict[str, List[float]],
    extra_history: Dict[str, List[float]] | None,
) -> Dict[str, List[float]]:
    merged = {k: [float(v) for v in vals] for k, vals in base_history.items()}
    if not extra_history:
        return merged
    for k, vals in extra_history.items():
        merged.setdefault(k, []).extend(float(v) for v in vals)
    return merged


def train(config: TrainingConfig) -> None:
    tf.keras.utils.set_random_seed(config.seed)

    # 1. Validate dataset completeness and image readability
    report = validate_dataset(dataset_dir=config.dataset_dir)

    # 2. Split 70% train / 15% val / 15% test BEFORE any augmentation
    (x_train, y_train), (x_val, y_val), (x_test, y_test) = create_stratified_splits(
        file_paths=report.file_paths,
        labels=report.labels,
        seed=config.seed,
    )
    print(
        f"Dataset splits -> Train: {len(x_train)}, Val: {len(x_val)}, Test: {len(x_test)}"
    )

    config.results_dir.mkdir(parents=True, exist_ok=True)
    config.model_path.parent.mkdir(parents=True, exist_ok=True)

    # Persist test split paths so evaluate.py evaluates on the exact held-out test set
    test_split_path = config.results_dir / "test_split.json"
    test_split_path.write_text(
        json.dumps(
            {
                "classes": EXPECTED_CLASSES,
                "seed": config.seed,
                "test_paths": x_test,
                "test_labels": y_test,
            },
            indent=2,
        ),
        encoding="utf-8",
    )

    # Save class index mapping
    save_class_mapping(EXPECTED_CLASSES, config.class_map_path)

    # 3. Build tf.data pipelines (augmentation applied to training split only)
    num_classes = len(EXPECTED_CLASSES)
    train_ds = build_tf_dataset(
        x_train,
        y_train,
        num_classes=num_classes,
        batch_size=config.batch_size,
        shuffle=True,
        augment=True,
        seed=config.seed,
    )
    val_ds = build_tf_dataset(
        x_val,
        y_val,
        num_classes=num_classes,
        batch_size=config.batch_size,
        shuffle=False,
        augment=False,
        seed=config.seed,
    )

    # 4. Build and train frozen MobileNetV2 + classification head
    model, base_model = build_mobilenetv2_model(
        num_classes=num_classes,
        dropout_rate=config.dropout_rate,
        learning_rate=config.learning_rate,
    )
    model.summary()

    callbacks = [
        tf.keras.callbacks.EarlyStopping(
            monitor="val_loss",
            patience=config.early_stopping_patience,
            restore_best_weights=True,
            verbose=1,
        ),
        tf.keras.callbacks.ModelCheckpoint(
            filepath=str(config.model_path),
            monitor="val_loss",
            mode="min",
            save_best_only=True,
            verbose=1,
        ),
    ]

    print("\n--- Stage A: Training Classification Head (Frozen MobileNetV2) ---")
    history = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=config.epochs,
        callbacks=callbacks,
    )

    ft_history_dict = None
    if config.fine_tune:
        print("\n--- Stage B (Optional): Fine-Tuning Upper MobileNetV2 Layers ---")
        base_model.trainable = True
        for layer in base_model.layers[: config.fine_tune_at_layer]:
            layer.trainable = False
        # Keep BatchNormalization layers frozen for stability
        for layer in base_model.layers:
            if isinstance(layer, tf.keras.layers.BatchNormalization):
                layer.trainable = False

        model.compile(
            optimizer=tf.keras.optimizers.Adam(learning_rate=config.fine_tune_lr),
            loss=tf.keras.losses.CategoricalCrossentropy(),
            metrics=["accuracy"],
        )
        total_epochs = len(history.history["loss"]) + config.fine_tune_epochs
        ft_history = model.fit(
            train_ds,
            validation_data=val_ds,
            initial_epoch=len(history.history["loss"]),
            epochs=total_epochs,
            callbacks=callbacks,
        )
        ft_history_dict = ft_history.history

    combined_history = merge_histories(history.history, ft_history_dict)

    history_json_path = config.results_dir / "training_history.json"
    history_json_path.write_text(
        json.dumps(
            {
                "config": {
                    **{k: str(v) if isinstance(v, Path) else v for k, v in asdict(config).items()},
                },
                "history": combined_history,
            },
            indent=2,
        ),
        encoding="utf-8",
    )

    plot_path = config.results_dir / "training_history.png"
    save_training_plots(combined_history, plot_path)

    print("\nTraining complete.")
    print(f"Saved best model:    {config.model_path}")
    print(f"Saved class map:     {config.class_map_path}")
    print(f"Saved history JSON:  {history_json_path}")
    print(f"Saved training plot: {plot_path}")
    print(f"Saved test split:    {test_split_path}")


def _parse_args() -> TrainingConfig:
    parser = argparse.ArgumentParser(
        description="Train PlantCare MobileNetV2 leaf disease classifier."
    )
    parser.add_argument("--dataset-dir", type=Path, default=DEFAULT_DATASET_DIR)
    parser.add_argument("--model-path", type=Path, default=DEFAULT_MODEL_PATH)
    parser.add_argument("--class-map-path", type=Path, default=DEFAULT_CLASS_MAP_PATH)
    parser.add_argument("--results-dir", type=Path, default=DEFAULT_RESULTS_DIR)
    parser.add_argument("--epochs", type=int, default=20)
    parser.add_argument("--batch-size", type=int, default=32)
    parser.add_argument("--learning-rate", type=float, default=1e-3)
    parser.add_argument("--dropout", type=float, default=0.2)
    parser.add_argument("--patience", type=int, default=5)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument(
        "--fine-tune",
        action="store_true",
        help="Optional second stage: unfreeze upper MobileNetV2 layers at low LR.",
    )
    parser.add_argument("--fine-tune-epochs", type=int, default=10)
    parser.add_argument("--fine-tune-lr", type=float, default=1e-5)
    args = parser.parse_args()

    return TrainingConfig(
        dataset_dir=args.dataset_dir,
        model_path=args.model_path,
        class_map_path=args.class_map_path,
        results_dir=args.results_dir,
        epochs=args.epochs,
        batch_size=args.batch_size,
        learning_rate=args.learning_rate,
        dropout_rate=args.dropout,
        early_stopping_patience=args.patience,
        seed=args.seed,
        fine_tune=args.fine_tune,
        fine_tune_epochs=args.fine_tune_epochs,
        fine_tune_lr=args.fine_tune_lr,
    )


if __name__ == "__main__":
    train(_parse_args())
