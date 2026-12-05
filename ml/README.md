# PlantCare ML — MobileNetV2 Training & Inference Pipeline

This directory implements the convolutional neural network (CNN) training, evaluation, and inference pipeline for **PlantCare**, grounded in:

> *"Plant Disease Recognition System Using Convolutional Neural Networks (CNNs) and Transfer Learning"* — Payal Gulati, September 2022.

---

## Methodology: Research Paper vs. Project Choices

### Adopted Directly from Gulati (2022)
- **Backbone**: `MobileNetV2` pretrained on ImageNet (`weights="imagenet"`, `include_top=False`)
- **Input Resolution**: `160 × 160 × 3` RGB
- **Preprocessing**: Official `tf.keras.applications.mobilenet_v2.preprocess_input` (applied once, scaling `[0, 255]` → `[-1, 1]`)
- **Transfer Learning Setup**: Frozen pretrained base model during initial training
- **Classification Head (Keras Functional API)**:
  `Input (160×160×3)` → `MobileNetV2` → `GlobalAveragePooling2D` → `Dropout (0.2)` → `Dense (6, Softmax)`
- **Optimization & Loss**: `Adam` optimizer with `CategoricalCrossentropy`
- **Evaluation Metrics**: Held-out accuracy, precision, recall, F1-score, and confusion matrix

### Project-Specific Implementation Choices
- **Six-Class Scope**: Focused on the PlantVillage Tomato and Potato subset supported by PlantCare (`Tomato___healthy`, `Tomato___Early_blight`, `Tomato___Late_blight`, `Potato___healthy`, `Potato___Early_blight`, `Potato___Late_blight`).
- **Leak-Free Stratified Splits**: Reproducible `70%` train / `15%` validation / `15%` test split created before applying any augmentation (`seed=42`).
- **Training-Only Augmentation**: Modest horizontal flip, small rotation (`±8%`), zoom (`±10%`), and brightness variation (`±10%`) applied only to the training set.
- **Safety & Reliability**: Dataset completeness/readability validator, `EarlyStopping` + `ModelCheckpoint` (`.keras` format), `training=False` on frozen BatchNorm layers, and optional stage-2 fine-tuning (`--fine-tune`).

---

## Folder Structure

```text
ml/
├── dataset/                   # Place the 6 PlantVillage class folders here
│   ├── Tomato___healthy/
│   ├── Tomato___Early_blight/
│   ├── Tomato___Late_blight/
│   ├── Potato___healthy/
│   ├── Potato___Early_blight/
│   └── Potato___Late_blight/
├── model/
│   ├── plantcare_model.keras  # Generated after training
│   └── class_names.json       # Generated class index mapping
├── training/
│   ├── dataset_utils.py       # Validation + 70/15/15 stratified splits
│   ├── preprocessing.py       # 160x160 RGB + MobileNetV2 preprocessing
│   ├── train.py               # Model construction & training pipeline
│   └── evaluate.py            # Held-out test set evaluation
├── inference/
│   └── classifier.py          # Single-load reusable inference wrapper
├── results/
│   ├── evaluation_results.json
│   ├── confusion_matrix.png
│   ├── classification_report.txt
│   └── training_history.png
├── requirements.txt
└── README.md
```

---

## Setup Instructions (Windows CPU-Compatible)

> **Python Version Requirement**: TensorFlow (`2.16–2.20`) supports **Python 3.10 – 3.13** on Windows (CPU). Python 3.14 does not have official TensorFlow PyPI wheels yet. Install **Python 3.12 (64-bit)** from `python.org` if your default Python is 3.14.

### 1. Create and Activate Virtual Environment

```powershell
cd "d:\major project\ml"
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 2. Place the Dataset (`ml/dataset/`)

If you download PlantVillage using `kagglehub`:

```python
import kagglehub
path = kagglehub.dataset_download("emmarex/plantdisease")
print("Path to dataset files:", path)
```

Copy **only the six required folders** from the downloaded `PlantVillage` directory into `d:\major project\ml\dataset\`:
- `Tomato___healthy`
- `Tomato___Early_blight`
- `Tomato___Late_blight`
- `Potato___healthy`
- `Potato___Early_blight`
- `Potato___Late_blight`

### 3. Validate the Dataset

```powershell
cd "d:\major project\ml"
python -m training.dataset_utils
```

### 4. Train the Model

```powershell
python -m training.train --epochs 20 --batch-size 32
```

*(Optional fine-tuning only if initial validation accuracy needs improvement:)*
```powershell
python -m training.train --epochs 20 --batch-size 32 --fine-tune --fine-tune-epochs 10
```

### 5. Evaluate on the Held-Out Test Set

```powershell
python -m training.evaluate
```

Outputs saved to `ml/results/`:
- `evaluation_results.json`
- `confusion_matrix.png`
- `classification_report.txt`
- `training_history.png`

---

## Google Colab Alternative (Faster Free GPU Training)

If local CPU training is slow, upload `ml/training/` (or clone the repo) to Google Colab with a **T4 GPU** runtime:
1. Run `kagglehub.dataset_download("emmarex/plantdisease")` in Colab and copy the 6 folders into `ml/dataset/`.
2. Run `python -m training.train` and `python -m training.evaluate`.
3. Download `ml/model/plantcare_model.keras`, `ml/model/class_names.json`, and `ml/results/*` back into your local `d:\major project\ml\` folders.

---

## Backend Integration & Known Limitations

- **FastAPI Integration**: The backend loads `ml/model/plantcare_model.keras` and `ml/model/class_names.json` once at startup via `lifespan` and uses `PlantCareClassifier` (`ml/inference/classifier.py`). If the model files are missing, `/api/predict` returns HTTP `503` instead of mock predictions.
- **Known Limitations**:
  - Trained strictly on the 6 Tomato and Potato PlantVillage classes; leaves from other species or unseen diseases will be forced into one of these 6 classes.
  - PlantVillage images often feature uniform lab backgrounds; field photos with heavy shadows, cluttered foliage, or extreme angles may yield lower confidence.
