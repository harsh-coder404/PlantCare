# PlantCare — FastAPI Backend

Lightweight Python + FastAPI backend for the **PlantCare** plant management and leaf disease detection web application.

Currently runs with an explicitly labelled **mock prediction service** (`"is_mock": true`) while preserving a stable API contract and modular ML structure (`app/ml/`) ready for a trained **MobileNetV2** (PlantVillage 6-class, `224 × 224`) TensorFlow/Keras model.

## Project Structure

```text
backend/
├── app/
│   ├── main.py                  # FastAPI app factory, lifespan model loading, CORS
│   ├── config.py                # Environment-driven settings
│   ├── data/
│   │   └── diseases.json        # Six supported Tomato & Potato disease classes
│   ├── ml/
│   │   ├── model_loader.py      # Singleton model loader invoked once at startup
│   │   └── classifier.py        # Classifier abstraction (mock -> MobileNetV2)
│   ├── models/
│   │   └── schemas.py           # Pydantic request/response contracts
│   ├── routes/
│   │   ├── health.py            # GET /api/health
│   │   ├── diseases.py          # GET /api/diseases
│   │   └── predictions.py       # POST /api/predict
│   └── services/
│       ├── image_service.py     # Pillow image validation + 224x224 RGB preprocessing
│       └── prediction_service.py
├── requirements.txt
├── .env.example
└── README.md
```

## Setup & Running Locally

```powershell
cd "d:\major project\backend"
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Interactive Swagger UI docs are available at `http://localhost:8000/docs`.

## API Endpoints

- `GET /api/health` — Returns service health status (`{"status": "healthy", "service": "PlantCare API"}`).
- `GET /api/diseases` — Returns all six supported Tomato and Potato classifications, descriptions, symptoms, and prevention guidance.
- `POST /api/predict` — Accepts `multipart/form-data` (`image`, `plant_type`), validates format (JPEG, PNG, WEBP) and size (max 5 MB), and returns a structured prediction with `"is_mock": true`.
