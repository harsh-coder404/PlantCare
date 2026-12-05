"""Evaluate the trained PlantCare MobileNetV2 model on the held-out test split."""

from __future__ import annotations

import argparse
import json
import time
from pathlib import Path
from typing import Dict, List

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import tensorflow as tf
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    precision_recall_fscore_support,
)

from training.dataset_utils import (
    DEFAULT_DATASET_DIR,
    ML_ROOT,
    create_stratified_splits,
    validate_dataset,
)
from training.preprocessing import build_tf_dataset

DEFAULT_MODEL_PATH = ML_ROOT / "model" / "plantcare_model.keras"
DEFAULT_CLASS_MAP_PATH = ML_ROOT / "model" / "class_names.json"
DEFAULT_RESULTS_DIR = ML_ROOT / "results"


def plot_confusion_matrix(
    cm: np.ndarray, class_names: List[str], output_path: Path
) -> None:
    fig, ax = plt.subplots(figsize=(9, 7.5), dpi=150)
    im = ax.imshow(cm, interpolation="nearest", cmap=plt.cm.Greens)
    ax.figure.colorbar(im, ax=ax)

    short_labels = [name.replace("___", "\n") for name in class_names]
    ax.set(
        xticks=np.arange(len(class_names)),
        yticks=np.arange(len(class_names)),
        xticklabels=short_labels,
        yticklabels=short_labels,
        title="PlantCare Test Set Confusion Matrix",
        ylabel="True Label",
        xlabel="Predicted Label",
    )
    plt.setp(ax.get_xticklabels(), rotation=25, ha="right", rotation_mode="anchor", fontsize=8)
    plt.setp(ax.get_yticklabels(), fontsize=8)

    thresh = cm.max() / 2.0 if cm.size else 0.0
    for i in range(cm.shape[0]):
        for j in range(cm.shape[1]):
            ax.text(
                j,
                i,
                format(cm[i, j], "d"),
                ha="center",
                va="center",
                color="white" if cm[i, j] > thresh else "black",
                fontsize=9,
                fontweight="bold",
            )

    plt.tight_layout()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    plt.savefig(output_path)
    plt.close(fig)


def evaluate(
    model_path: Path = DEFAULT_MODEL_PATH,
    class_map_path: Path = DEFAULT_CLASS_MAP_PATH,
    results_dir: Path = DEFAULT_RESULTS_DIR,
    dataset_dir: Path = DEFAULT_DATASET_DIR,
    batch_size: int = 32,
) -> Dict:
    if not model_path.is_file():
        raise FileNotFoundError(
            f"Trained model not found at {model_path}. Run training first."
        )
    if not class_map_path.is_file():
        raise FileNotFoundError(
            f"Class mapping not found at {class_map_path}. Run training first."
        )

    class_map = json.loads(class_map_path.read_text(encoding="utf-8"))
    class_names: List[str] = class_map["classes"]
    num_classes = len(class_names)

    test_split_path = results_dir / "test_split.json"
    if test_split_path.is_file():
        split_data = json.loads(test_split_path.read_text(encoding="utf-8"))
        x_test = split_data["test_paths"]
        y_test = split_data["test_labels"]
    else:
        report = validate_dataset(dataset_dir=dataset_dir)
        _, _, (x_test, y_test) = create_stratified_splits(
            report.file_paths, report.labels, seed=42
        )

    if not x_test:
        raise RuntimeError("Test split is empty; cannot run evaluation.")

    model = tf.keras.models.load_model(model_path)

    test_ds = build_tf_dataset(
        x_test,
        y_test,
        num_classes=num_classes,
        batch_size=batch_size,
        shuffle=False,
        augment=False,
    )

    # Warm-up pass so TensorFlow graph tracing is excluded from per-image latency
    for sample_batch, _ in test_ds.take(1):
        model.predict(sample_batch, verbose=0)

    start_time = time.perf_counter()
    probabilities = model.predict(test_ds, verbose=1)
    elapsed_sec = time.perf_counter() - start_time

    y_true = np.array(y_test, dtype=int)
    y_pred = np.argmax(probabilities, axis=1)

    accuracy = float(accuracy_score(y_true, y_pred))
    prec_macro, rec_macro, f1_macro, _ = precision_recall_fscore_support(
        y_true, y_pred, average="macro", zero_division=0
    )
    prec_weighted, rec_weighted, f1_weighted, _ = precision_recall_fscore_support(
        y_true, y_pred, average="weighted", zero_division=0
    )
    cm = confusion_matrix(y_true, y_pred, labels=list(range(num_classes)))

    report_text = classification_report(
        y_true,
        y_pred,
        labels=list(range(num_classes)),
        target_names=class_names,
        digits=4,
        zero_division=0,
    )
    report_dict = classification_report(
        y_true,
        y_pred,
        labels=list(range(num_classes)),
        target_names=class_names,
        digits=4,
        zero_division=0,
        output_dict=True,
    )

    avg_inference_ms = (elapsed_sec / len(x_test)) * 1000.0

    results_dir.mkdir(parents=True, exist_ok=True)
    eval_payload = {
        "model_path": str(model_path),
        "num_test_images": len(x_test),
        "accuracy": round(accuracy, 4),
        "precision_macro": round(float(prec_macro), 4),
        "recall_macro": round(float(rec_macro), 4),
        "f1_macro": round(float(f1_macro), 4),
        "precision_weighted": round(float(prec_weighted), 4),
        "recall_weighted": round(float(rec_weighted), 4),
        "f1_weighted": round(float(f1_weighted), 4),
        "avg_inference_time_ms_per_image": round(avg_inference_ms, 3),
        "total_inference_time_sec": round(elapsed_sec, 4),
        "classes": class_names,
        "confusion_matrix": cm.tolist(),
        "per_class_metrics": {
            cls: report_dict[cls] for cls in class_names if cls in report_dict
        },
    }

    eval_json_path = results_dir / "evaluation_results.json"
    eval_json_path.write_text(json.dumps(eval_payload, indent=2), encoding="utf-8")

    report_txt_path = results_dir / "classification_report.txt"
    report_txt_path.write_text(
        f"PlantCare MobileNetV2 Test Evaluation\n"
        f"Test images: {len(x_test)}\n"
        f"Accuracy: {accuracy:.4f}\n"
        f"Avg inference time / image: {avg_inference_ms:.2f} ms\n\n"
        f"{report_text}\n",
        encoding="utf-8",
    )

    cm_path = results_dir / "confusion_matrix.png"
    plot_confusion_matrix(cm, class_names, cm_path)

    print("\n=== Held-Out Test Evaluation Results ===")
    print(f"Test Images:        {len(x_test)}")
    print(f"Accuracy:           {accuracy * 100:.2f}%")
    print(f"Macro Precision:    {prec_macro:.4f}")
    print(f"Macro Recall:       {rec_macro:.4f}")
    print(f"Macro F1-score:     {f1_macro:.4f}")
    print(f"Avg Inference Time: {avg_inference_ms:.2f} ms / image")
    print("\n" + report_text)
    print(f"Saved JSON report:   {eval_json_path}")
    print(f"Saved text report:   {report_txt_path}")
    print(f"Saved confusion png: {cm_path}")

    return eval_payload


def _parse_args():
    parser = argparse.ArgumentParser(
        description="Evaluate trained PlantCare MobileNetV2 model on test split."
    )
    parser.add_argument("--model-path", type=Path, default=DEFAULT_MODEL_PATH)
    parser.add_argument("--class-map-path", type=Path, default=DEFAULT_CLASS_MAP_PATH)
    parser.add_argument("--results-dir", type=Path, default=DEFAULT_RESULTS_DIR)
    parser.add_argument("--dataset-dir", type=Path, default=DEFAULT_DATASET_DIR)
    parser.add_argument("--batch-size", type=int, default=32)
    return parser.parse_args()


if __name__ == "__main__":
    args = _parse_args()
    evaluate(
        model_path=args.model_path,
        class_map_path=args.class_map_path,
        results_dir=args.results_dir,
        dataset_dir=args.dataset_dir,
        batch_size=args.batch_size,
    )
