"""Dataset validation and reproducible stratified splitting for PlantCare."""

from __future__ import annotations

import argparse
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List, Sequence, Tuple

from PIL import Image, UnidentifiedImageError

ML_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DATASET_DIR = ML_ROOT / "dataset"

EXPECTED_CLASSES: List[str] = [
    "Tomato___healthy",
    "Tomato___Early_blight",
    "Tomato___Late_blight",
    "Potato___healthy",
    "Potato___Early_blight",
    "Potato___Late_blight",
]

SUPPORTED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp"}
MIN_SAMPLES_PER_CLASS = 10


class DatasetValidationError(RuntimeError):
    """Raised when the dataset directory fails completeness or integrity checks."""


@dataclass
class DatasetReport:
    dataset_dir: Path
    class_counts: Dict[str, int]
    file_paths: List[str]
    labels: List[int]
    unsupported_files: List[str]
    unreadable_files: List[str]
    missing_classes: List[str]


def validate_dataset(
    dataset_dir: Path = DEFAULT_DATASET_DIR,
    expected_classes: Sequence[str] = EXPECTED_CLASSES,
    min_samples_per_class: int = MIN_SAMPLES_PER_CLASS,
    strict_bad_files: bool = True,
) -> DatasetReport:
    """
    Validate that all six expected PlantVillage class folders exist, contain readable
    images, and have enough samples for a stratified 70/15/15 split.
    """
    dataset_dir = Path(dataset_dir)
    if not dataset_dir.is_dir():
        raise DatasetValidationError(
            f"Dataset directory does not exist: {dataset_dir}\n"
            "Place the six PlantVillage class folders inside ml/dataset/."
        )

    missing_classes: List[str] = []
    class_counts: Dict[str, int] = {}
    file_paths: List[str] = []
    labels: List[int] = []
    unsupported_files: List[str] = []
    unreadable_files: List[str] = []

    for class_idx, class_name in enumerate(expected_classes):
        class_dir = dataset_dir / class_name
        if not class_dir.is_dir():
            missing_classes.append(class_name)
            class_counts[class_name] = 0
            continue

        valid_in_class = 0
        for entry in sorted(class_dir.iterdir()):
            if not entry.is_file():
                continue

            if entry.suffix.lower() not in SUPPORTED_EXTENSIONS:
                unsupported_files.append(str(entry))
                continue

            try:
                with Image.open(entry) as img:
                    img.verify()
            except (UnidentifiedImageError, OSError, SyntaxError):
                unreadable_files.append(str(entry))
                continue

            file_paths.append(str(entry))
            labels.append(class_idx)
            valid_in_class += 1

        class_counts[class_name] = valid_in_class

    print_dataset_summary(
        dataset_dir=dataset_dir,
        class_counts=class_counts,
        missing_classes=missing_classes,
        unsupported_files=unsupported_files,
        unreadable_files=unreadable_files,
    )

    errors: List[str] = []
    if missing_classes:
        errors.append(
            "Missing required class directories: " + ", ".join(missing_classes)
        )

    underpopulated = [
        f"{name} ({count} images)"
        for name, count in class_counts.items()
        if name not in missing_classes and count < min_samples_per_class
    ]
    if underpopulated:
        errors.append(
            f"Classes below minimum threshold ({min_samples_per_class} images): "
            + ", ".join(underpopulated)
        )

    if strict_bad_files and (unsupported_files or unreadable_files):
        errors.append(
            f"Detected {len(unsupported_files)} unsupported file(s) and "
            f"{len(unreadable_files)} unreadable image(s). Remove or fix them before training."
        )

    if errors:
        raise DatasetValidationError("\n".join(errors))

    return DatasetReport(
        dataset_dir=dataset_dir,
        class_counts=class_counts,
        file_paths=file_paths,
        labels=labels,
        unsupported_files=unsupported_files,
        unreadable_files=unreadable_files,
        missing_classes=missing_classes,
    )


def print_dataset_summary(
    dataset_dir: Path,
    class_counts: Dict[str, int],
    missing_classes: Sequence[str],
    unsupported_files: Sequence[str],
    unreadable_files: Sequence[str],
) -> None:
    total = sum(class_counts.values())
    print("\n=== PlantCare Dataset Validation Report ===")
    print(f"Dataset path: {dataset_dir}")
    print(f"Total valid images: {total}")
    print("\nClass Distribution:")
    for class_name, count in class_counts.items():
        status = "MISSING" if class_name in missing_classes else "OK"
        pct = (count / total * 100.0) if total > 0 else 0.0
        print(f"  - {class_name:<24} {count:>5} images ({pct:5.1f}%) [{status}]")

    if unsupported_files:
        print(f"\nUnsupported files ({len(unsupported_files)}):")
        for path in unsupported_files[:10]:
            print(f"  * {path}")

    if unreadable_files:
        print(f"\nUnreadable / corrupted images ({len(unreadable_files)}):")
        for path in unreadable_files[:10]:
            print(f"  * {path}")
    print("===========================================\n")


def create_stratified_splits(
    file_paths: Sequence[str],
    labels: Sequence[int],
    train_ratio: float = 0.70,
    val_ratio: float = 0.15,
    test_ratio: float = 0.15,
    seed: int = 42,
) -> Tuple[
    Tuple[List[str], List[int]],
    Tuple[List[str], List[int]],
    Tuple[List[str], List[int]],
]:
    """
    Create a reproducible, stratified 70% train / 15% validation / 15% test split
    prior to any augmentation so zero data leaks across splits.
    """
    from sklearn.model_selection import train_test_split
    if round(train_ratio + val_ratio + test_ratio, 6) != 1.0:
        raise ValueError("train_ratio + val_ratio + test_ratio must equal 1.0")

    paths_list = list(file_paths)
    labels_list = list(labels)

    x_train, x_temp, y_train, y_temp = train_test_split(
        paths_list,
        labels_list,
        test_size=(1.0 - train_ratio),
        stratify=labels_list,
        random_state=seed,
    )

    relative_test_ratio = test_ratio / (val_ratio + test_ratio)
    x_val, x_test, y_val, y_test = train_test_split(
        x_temp,
        y_temp,
        test_size=relative_test_ratio,
        stratify=y_temp,
        random_state=seed,
    )

    return (x_train, y_train), (x_val, y_val), (x_test, y_test)


def _main() -> None:
    parser = argparse.ArgumentParser(
        description="Validate the six-class PlantVillage dataset inside ml/dataset/."
    )
    parser.add_argument(
        "--dataset-dir",
        type=Path,
        default=DEFAULT_DATASET_DIR,
        help="Path to dataset directory containing the six class folders.",
    )
    parser.add_argument(
        "--allow-bad-files",
        action="store_true",
        help="Warn on unsupported/corrupt files instead of failing validation.",
    )
    args = parser.parse_args()

    try:
        validate_dataset(
            dataset_dir=args.dataset_dir,
            strict_bad_files=not args.allow_bad_files,
        )
    except DatasetValidationError as exc:
        print(f"Dataset validation failed:\n{exc}", file=sys.stderr)
        sys.exit(1)
    print("Dataset validation passed.")


if __name__ == "__main__":
    _main()
