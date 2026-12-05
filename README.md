<<<<<<< HEAD
# PlantCare — Intelligent Plant Management & Leaf Disease Detection

**PlantCare** is a full-stack web application designed for monitoring crop health, organizing plant specimens, and detecting foliar diseases from leaf photographs. Built with a modern botanical SaaS interface and a modular **FastAPI** backend, PlantCare streamlines plant inventory tracking, diagnostic leaf scanning, symptom inspection, and actionable prevention guidance.

---

## Key Features

### 1. Interactive Botanical Dashboard
- Live overview cards tracking total monitored plants, total leaf scans, healthy scans, and diseased scans.
- Visual analytics powered by **Recharts**, including **Disease Distribution**, **Plant Species Distribution**, and **Weekly Scan Activity** charts.
- Quick-access **Recent Predictions** feed linked directly to detailed diagnostic reports.

### 2. Plant Inventory & Specimen Profiles
- **My Plants**: Searchable and species-filterable gallery displaying plant cards with imagery, cultivar details, location, scan counts, and latest health status. Supports adding new plants and deleting specimens with confirmation prompts.
- **Plant Details**: Dedicated specimen profile featuring care notes, metadata, chronological scan history, and a one-click **Start New Disease Scan** workflow.

### 3. Leaf Disease Detection Workflow
- **Disease Detection**: Plant selector, drag-and-drop leaf image uploader with instant preview, replace/remove controls, client-side and server-side validation (JPEG, PNG, WEBP up to 5 MB), loading indicators, and direct integration with the FastAPI prediction endpoint.
- **Prediction Result**: Displays the analyzed leaf photograph, crop species, detected condition, confidence score indicator, pathological summary, observed symptoms, and prevention steps, along with quick navigation back to plant details or a new scan.

### 4. Pathology Catalog & Admin Workspace
- **Admin Dashboard**: Aggregated prediction analytics, team activity overview, and an interactive **Disease Management Catalog** supporting adding, editing, and removing disease entries.

---

## Supported Classifications

PlantCare currently targets six foliar health and disease classes across **Tomato** and **Potato** crops:

| Crop | Classification | Severity | Causal Agent |
| :--- | :--- | :--- | :--- |
| **Tomato** | Tomato Healthy | None | — |
| **Tomato** | Tomato Early Blight | Moderate | *Alternaria solani* (Fungus) |
| **Tomato** | Tomato Late Blight | Critical | *Phytophthora infestans* (Oomycete) |
| **Potato** | Potato Healthy | None | — |
| **Potato** | Potato Early Blight | Moderate | *Alternaria solani* (Fungus) |
| **Potato** | Potato Late Blight | Critical | *Phytophthora infestans* (Oomycete) |

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, React Router, Lucide React, Recharts |
| **Backend** | Python, FastAPI, Uvicorn, Pydantic, Pillow, `python-multipart` |
| **ML Pipeline** | Modular classifier architecture (`224 × 224` RGB preprocessing, MobileNetV2 / PlantVillage-ready) |

---

## Project Structure

```text
plantcare/
├── frontend/
│   ├── src/
│   │   ├── assets/images/        # Plant and diagnostic leaf imagery
│   │   ├── components/           # Reusable UI cards, charts, modals, and uploader
│   │   ├── data/                 # Structured plants, predictions, diseases, and metrics
│   │   ├── hooks/                # Centralized PlantCare state context
│   │   ├── layouts/              # Responsive sidebar and header shell
│   │   ├── pages/                # Dashboard, My Plants, Plant Details, Detection, Result, Admin
│   │   ├── services/             # FastAPI HTTP client (api.js)
│   │   └── utils/                # Date/confidence formatters and file validators
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
└── backend/
    ├── app/
    │   ├── data/                 # Reference pathology catalog (diseases.json)
    │   ├── ml/                   # Startup model loader and classifier interface
    │   ├── models/               # Pydantic request/response schemas
    │   ├── routes/               # /api/health, /api/diseases, /api/predict
    │   ├── services/             # Pillow image validation and prediction orchestration
    │   ├── config.py             # Environment-based configuration
    │   └── main.py               # FastAPI app factory, CORS, and lifespan hooks
    ├── .env.example
    ├── requirements.txt
    └── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+ and **npm**
- **Python** 3.10+

### 1. Run the FastAPI Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

- API Base URL: `http://localhost:8000`
- Interactive Swagger Docs: `http://localhost:8000/docs`

### 2. Run the React Frontend

Open a new terminal in the project root:

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

- Frontend URL: `http://localhost:5173`

### Environment Variables

**Frontend (`frontend/.env`)**
```env
VITE_API_BASE_URL=http://localhost:8000
```

**Backend (`backend/.env`)**
```env
APP_NAME=PlantCare API
APP_VERSION=1.0.0
API_PREFIX=/api
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
MAX_IMAGE_SIZE_MB=5
```

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns service health status (`{"status": "healthy", "service": "PlantCare API"}`). |
| `GET` | `/api/diseases` | Returns all six supported Tomato and Potato classifications with descriptions, symptoms, and prevention steps. |
| `POST` | `/api/predict` | Accepts `multipart/form-data` (`image`, `plant_type`), validates format (JPEG, PNG, WEBP) and size (max 5 MB), and returns the predicted condition, confidence score, and care guidance. |

### Sample Prediction Request (`POST /api/predict`)

Form fields:
- `image`: Leaf photograph file (`.jpg`, `.jpeg`, `.png`, or `.webp`, max `5 MB`)
- `plant_type`: `"Tomato"` or `"Potato"`

Sample JSON response:

```json
{
  "plant": "Tomato",
  "disease": "Early Blight",
  "confidence": 0.942,
  "description": "A common fungal disease affecting older lower tomato leaves first, characterized by dark concentric rings ('bulls-eye' lesions) surrounded by yellow chlorotic tissue.",
  "symptoms": [
    "Small dark brown to black spots on older lower leaves",
    "Concentric target-like rings within expanding lesions",
    "Yellowing (chlorosis) around spots leading to premature leaf drop"
  ],
  "prevention": [
    "Prune and discard infected lower leaves promptly; do not compost",
    "Apply organic mulch to prevent soil-borne spores from splashing",
    "Rotate solanaceous crops on a 3-year cycle and apply copper-based fungicide if persistent"
  ]
}
```

---

## CNN Model Architecture Readiness

The backend isolates machine learning responsibilities inside `backend/app/ml/`:
- **`model_loader.py`**: Loads model weights once during FastAPI `lifespan` startup so inference requests never reload the model.
- **`image_service.py`**: Validates uploaded payloads with Pillow and converts inputs into standardized `224 × 224` RGB images tailored for **MobileNetV2**.
- **`classifier.py`**: Encapsulates classification behind a stable interface, allowing a trained TensorFlow/Keras MobileNetV2 model (trained on the PlantVillage dataset) to be plugged in seamlessly without modifying API routes or frontend contracts.
=======
# PlantCare
An application to detect disease using plant leaves image
>>>>>>> f89ebac0c50357f564fa7b6469f3363b3e1750f5
