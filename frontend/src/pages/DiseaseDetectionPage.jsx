import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ScanSearch,
  AlertCircle,
  ServerCrash,
  RefreshCw,
  CheckCircle2,
  Sprout,
  Info,
} from 'lucide-react';
import { usePlantCare } from '../hooks/usePlantCare';
import { ImageUploader } from '../components/ImageUploader';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { StatusBadge } from '../components/StatusBadge';
import { API_BASE_URL, predictLeafDisease } from '../services/api';

const SUPPORTED_CLASSES = [
  'Tomato Healthy',
  'Tomato Early Blight',
  'Tomato Late Blight',
  'Potato Healthy',
  'Potato Early Blight',
  'Potato Late Blight',
];

export function DiseaseDetectionPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    plants,
    backendStatus,
    refreshBackendHealth,
    recordPrediction,
  } = usePlantCare();

  const initialPlantId = searchParams.get('plantId');
  const [selectedPlantId, setSelectedPlantId] = useState(() => {
    if (initialPlantId && plants.some((p) => p.id === initialPlantId)) {
      return initialPlantId;
    }
    return plants[0]?.id || '';
  });

  const selectedPlant = useMemo(
    () => plants.find((p) => p.id === selectedPlantId) || null,
    [plants, selectedPlantId]
  );

  const [plantType, setPlantType] = useState(() => selectedPlant?.species || 'Tomato');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileError, setFileError] = useState(null);
  const [apiError, setApiError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (selectedPlant) {
      setPlantType(selectedPlant.species);
    }
  }, [selectedPlant]);

  useEffect(() => {
    if (!selectedPlantId && plants.length > 0) {
      setSelectedPlantId(plants[0].id);
    }
  }, [plants, selectedPlantId]);

  const handleFileSelect = (chosenFile, validation) => {
    setApiError(null);
    if (!validation.valid) {
      setFile(null);
      setPreviewUrl(null);
      setFileError(validation.error);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFile(chosenFile);
      setPreviewUrl(typeof reader.result === 'string' ? reader.result : null);
      setFileError(null);
    };
    reader.readAsDataURL(chosenFile);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setPreviewUrl(null);
    setFileError(null);
    setApiError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);

    if (!selectedPlant) {
      setApiError({
        title: 'Plant Selection Required',
        message: 'Please select a plant specimen before running disease detection.',
        isServiceIssue: false,
      });
      return;
    }

    if (!file) {
      setFileError('Please upload a leaf image before submitting.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await predictLeafDisease({
        imageFile: file,
        plantType,
      });

      const recorded = recordPrediction({
        plantId: selectedPlant.id,
        plantName: selectedPlant.name,
        image: previewUrl,
        result,
      });

      navigate('/result', { state: { prediction: recorded } });
    } catch (err) {
      const isServiceIssue =
        Boolean(err?.isNetworkError) || err?.status === 503 || !err?.status;
      setApiError({
        title: isServiceIssue
          ? 'Prediction Service Unavailable'
          : 'Prediction Could Not Be Completed',
        message:
          err?.message ||
          `Unable to reach the FastAPI prediction endpoint at ${API_BASE_URL}/api/predict.`,
        isServiceIssue,
      });
      refreshBackendHealth();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Detection Workflow Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-8 bg-white rounded-2xl border border-[#dce8df] p-6 shadow-xs space-y-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#edf4ef] pb-4">
          <div>
            <h2 className="text-lg font-semibold text-[#14231b]">
              Leaf Disease Classification
            </h2>
            <p className="text-xs text-[#5b7164] mt-0.5">
              Select a plant specimen, attach a leaf photograph, and submit to the FastAPI
              prediction service.
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border ${
              backendStatus === 'online'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : backendStatus === 'offline'
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                backendStatus === 'online'
                  ? 'bg-emerald-500'
                  : backendStatus === 'offline'
                  ? 'bg-amber-500'
                  : 'bg-slate-400 animate-pulse'
              }`}
            />
            {backendStatus === 'online'
              ? 'Backend Online'
              : backendStatus === 'offline'
              ? 'Backend Offline'
              : 'Checking Backend...'}
          </span>
        </div>

        {/* Step 1: Select Plant */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="plant-select"
              className="text-xs font-semibold uppercase tracking-wider text-[#2c4235]"
            >
              1. Select Monitored Plant
            </label>
            <Link
              to="/plants"
              className="text-xs font-medium text-emerald-700 hover:text-emerald-800"
            >
              Manage Plants
            </Link>
          </div>

          {plants.length === 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 flex items-center justify-between gap-3">
              <span>No plants exist in your inventory yet. Add a plant first to scan leaves.</span>
              <Link
                to="/plants"
                className="shrink-0 rounded-lg bg-amber-700 px-3 py-1.5 font-semibold text-white"
              >
                Add Plant
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <select
                id="plant-select"
                value={selectedPlantId}
                onChange={(e) => setSelectedPlantId(e.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] px-3.5 py-2.5 text-sm font-medium text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none"
              >
                {plants.map((plant) => (
                  <option key={plant.id} value={plant.id}>
                    {plant.name} ({plant.species})
                  </option>
                ))}
              </select>

              <select
                aria-label="Plant type sent to prediction API"
                value={plantType}
                onChange={(e) => setPlantType(e.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] px-3.5 py-2.5 text-sm font-medium text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none"
              >
                <option value="Tomato">Plant Type: Tomato</option>
                <option value="Potato">Plant Type: Potato</option>
              </select>
            </div>
          )}

          {selectedPlant && (
            <div className="flex items-center gap-3 rounded-xl border border-[#dce8df] bg-[#f6faf7] p-3">
              <img
                src={selectedPlant.image}
                alt={selectedPlant.name}
                className="h-11 w-11 rounded-lg object-cover border border-[#dce8df]"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#14231b] truncate">
                  {selectedPlant.name}
                </p>
                <p className="text-[11px] text-[#5b7164] truncate">
                  {selectedPlant.cultivar} · {selectedPlant.scanCount} previous scan(s)
                </p>
              </div>
              <StatusBadge status={selectedPlant.lastPrediction} />
            </div>
          )}
        </div>

        {/* Step 2: Upload Leaf Image */}
        <div className="space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#2c4235]">
            2. Upload Leaf Photograph
          </label>
          <ImageUploader
            file={file}
            previewUrl={previewUrl}
            error={fileError}
            onFileSelect={handleFileSelect}
            onRemove={handleRemoveFile}
            disabled={isSubmitting}
          />
        </div>

        {/* Loading or API Error feedback */}
        {isSubmitting && (
          <LoadingIndicator
            title="Running Leaf Disease Analysis..."
            description={`Uploading image (${plantType}) to ${API_BASE_URL}/api/predict.`}
          />
        )}

        {apiError && !isSubmitting && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-3"
          >
            <div className="flex items-start gap-3">
              {apiError.isServiceIssue ? (
                <ServerCrash className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-rose-900">
                  {apiError.title}
                </h3>
                <p className="mt-1 text-xs text-rose-800 leading-relaxed">
                  {apiError.message}
                </p>
                {apiError.isServiceIssue && (
                  <p className="mt-2 text-[11px] text-rose-700">
                    Configured endpoint:{' '}
                    <code className="rounded bg-rose-100 px-1.5 py-0.5 font-mono">
                      POST {API_BASE_URL}/api/predict
                    </code>
                  </p>
                )}
              </div>
            </div>
            {apiError.isServiceIssue && (
              <div className="flex items-center gap-2 pl-8">
                <button
                  type="button"
                  onClick={refreshBackendHealth}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 transition-colors"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Check Backend Connection
                </button>
              </div>
            )}
          </div>
        )}

        {/* Submit */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#edf4ef]">
          <p className="text-xs text-[#5b7164] flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 text-emerald-700" />
            Requires active FastAPI server; offline requests will show an error.
          </p>

          <button
            type="submit"
            disabled={isSubmitting || !selectedPlant || !file}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1f5139] hover:bg-[#193e2c] disabled:bg-[#a9bfb2] disabled:cursor-not-allowed px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors"
          >
            <ScanSearch className="h-4 w-4" />
            <span>{isSubmitting ? 'Analyzing...' : 'Analyze Leaf'}</span>
          </button>
        </div>
      </form>

      {/* Right Reference Panel */}
      <aside className="lg:col-span-4 space-y-5">
        <div className="bg-white rounded-2xl border border-[#dce8df] p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf4ef] text-[#1f5139]">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#14231b]">
                Supported Plant Classes
              </h3>
              <p className="text-xs text-[#5b7164]">Initial diagnostic scope</p>
            </div>
          </div>

          <ul className="space-y-2">
            {SUPPORTED_CLASSES.map((cls) => (
              <li
                key={cls}
                className="flex items-center gap-2.5 rounded-xl bg-[#f6faf7] border border-[#dce8df] px-3 py-2 text-xs font-medium text-[#193e2c]"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>{cls}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-[#dce8df] p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-[#14231b]">
            <Info className="h-4 w-4 text-emerald-700" />
            <h3 className="text-sm font-semibold">Capture Guidelines</h3>
          </div>
          <ul className="space-y-2 text-xs text-[#4b6356] leading-relaxed list-disc pl-4">
            <li>Center a single leaf against a plain or natural soil background.</li>
            <li>Use soft, even daylight without harsh shadows or flash glare.</li>
            <li>Ensure lesions or leaf margins are crisp and in focus.</li>
            <li>Accepted formats: JPG, PNG, or WEBP under 5 MB.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
