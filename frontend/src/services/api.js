/**
 * API client for communicating with the PlantCare FastAPI backend.
 * Base URL is configured via VITE_API_BASE_URL in .env.
 */

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, { status = null, isNetworkError = false, details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isNetworkError = isNetworkError;
    this.details = details;
  }
}

async function parseErrorResponse(response) {
  try {
    const data = await response.json();
    return data?.detail || data?.message || `Server responded with status ${response.status}`;
  } catch {
    return `Server responded with status ${response.status}`;
  }
}

/**
 * GET /api/health
 * Checks if the FastAPI backend is reachable and healthy.
 */
export async function checkBackendHealth(signal) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });

    if (!response.ok) {
      const msg = await parseErrorResponse(response);
      throw new ApiError(msg, { status: response.status });
    }

    return await response.json();
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err.name === 'AbortError') throw err;
    throw new ApiError(
      `Unable to reach PlantCare API at ${API_BASE_URL}. Ensure the FastAPI server is running.`,
      { isNetworkError: true, details: err.message }
    );
  }
}

/**
 * GET /api/diseases
 * Fetches disease reference catalog from backend.
 */
export async function fetchDiseases(signal) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/diseases`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });

    if (!response.ok) {
      const msg = await parseErrorResponse(response);
      throw new ApiError(msg, { status: response.status });
    }

    return await response.json();
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err.name === 'AbortError') throw err;
    throw new ApiError(
      `Failed to fetch diseases from ${API_BASE_URL}/api/diseases.`,
      { isNetworkError: true, details: err.message }
    );
  }
}

/**
 * POST /api/predict
 * Submits multipart/form-data with `image` and `plant_type` to FastAPI backend.
 *
 * Expected response shape:
 * {
 *   "plant": "Tomato",
 *   "disease": "Early Blight",
 *   "confidence": 0.942,
 *   "description": "...",
 *   "symptoms": ["..."],
 *   "prevention": ["..."],
 *   "is_mock": true
 * }
 */
export async function predictLeafDisease({ imageFile, plantType }) {
  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('plant_type', plantType);

  try {
    const response = await fetch(`${API_BASE_URL}/api/predict`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const msg = await parseErrorResponse(response);
      throw new ApiError(msg, { status: response.status });
    }

    const data = await response.json();
    return {
      plant: data.plant ?? plantType,
      disease: data.disease ?? 'Unknown',
      confidence: typeof data.confidence === 'number' ? data.confidence : 0,
      description: data.description ?? 'No description provided by backend.',
      symptoms: Array.isArray(data.symptoms) ? data.symptoms : [],
      prevention: Array.isArray(data.prevention) ? data.prevention : [],
      is_mock: Boolean(data.is_mock),
    };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(
      `Prediction request failed: could not connect to the FastAPI backend at ${API_BASE_URL}/api/predict. Start the backend server and try again.`,
      { isNetworkError: true, details: err.message }
    );
  }
}
