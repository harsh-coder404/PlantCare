# PlantCare — FastAPI Backend

Lightweight Python + FastAPI backend for the **PlantCare** plant management and leaf disease detection web application.

Runs live inference using the trained **MobileNetV2** CNN (`160 × 160` RGB) saved under `ml/model/plantcare_model.keras` and `ml/model/class_names.json`, returning `"is_mock": false`.

## Setup & Running Locally (Python 3.12)

```powershell
cd "d:\major project\backend"
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Interactive Swagger UI docs are available at `http://localhost:8000/docs`.

## API Endpoints

- `GET /api/health` — Returns service health status (`{"status": "healthy", "service": "PlantCare API"}`).
- `GET /api/diseases` — Returns all six supported Tomato and Potato classifications, descriptions, symptoms, and prevention guidance.
- `POST /api/predict` — Accepts `multipart/form-data` (`image`, `plant_type`), validates format (JPEG, PNG, WEBP) and size (max 5 MB), verifies plant type compatibility, runs MobileNetV2 inference loaded once at startup, and returns `"is_mock": false` (or HTTP `503` if the trained model is missing).
