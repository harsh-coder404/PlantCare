import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  ScanLine,
  ScanSearch,
  Trash2,
  FileText,
  Sprout,
} from 'lucide-react';
import { usePlantCare } from '../hooks/usePlantCare';
import { StatusBadge } from '../components/StatusBadge';
import { PredictionCard } from '../components/PredictionCard';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { EmptyState } from '../components/EmptyState';
import { formatConfidence, formatDate } from '../utils/formatters';

export function PlantDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getPlantById, getPredictionsForPlant, deletePlant, setLatestPrediction } =
    usePlantCare();

  const [confirmOpen, setConfirmOpen] = useState(false);

  const plant = getPlantById(id);
  const history = plant ? getPredictionsForPlant(plant.id) : [];

  if (!plant) {
    return (
      <EmptyState
        icon={Sprout}
        title="Plant not found"
        description="This plant specimen may have been deleted or the URL is invalid."
        action={
          <Link
            to="/plants"
            className="inline-flex items-center gap-2 rounded-xl bg-[#1f5139] px-4 py-2 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Plants
          </Link>
        }
      />
    );
  }

  const handleOpenPrediction = (prediction) => {
    setLatestPrediction(prediction);
    navigate('/result');
  };

  const handleDelete = () => {
    deletePlant(plant.id);
    setConfirmOpen(false);
    navigate('/plants');
  };

  return (
    <div className="space-y-6">
      {/* Top breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/plants"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4b6356] hover:text-[#14231b] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to My Plants</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Plant
          </button>
          <Link
            to={`/detect?plantId=${plant.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1f5139] hover:bg-[#193e2c] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors"
          >
            <ScanSearch className="h-4 w-4" />
            Start New Disease Scan
          </Link>
        </div>
      </div>

      {/* Specimen Overview Card */}
      <section className="bg-white rounded-2xl border border-[#dce8df] shadow-xs overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 lg:col-span-4 bg-[#edf4ef] min-h-[240px]">
            <img
              src={plant.image}
              alt={plant.name}
              className="h-full w-full object-cover max-h-[340px]"
            />
          </div>

          <div className="md:col-span-7 lg:col-span-8 p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center rounded-lg bg-[#edf4ef] px-2.5 py-1 text-xs font-semibold text-[#1f5139]">
                    {plant.species}
                  </span>
                  <h2 className="mt-2.5 text-2xl font-bold text-[#14231b]">{plant.name}</h2>
                  <p className="text-sm text-[#5b7164] mt-0.5">
                    {plant.cultivar || plant.species}
                  </p>
                </div>
                <StatusBadge status={plant.lastPrediction} size="md" />
              </div>

              {plant.notes && (
                <div className="mt-4 rounded-xl bg-[#f6faf7] border border-[#dce8df] p-3.5 flex items-start gap-2.5">
                  <FileText className="h-4 w-4 text-[#1f5139] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#3b5245] leading-relaxed">{plant.notes}</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#edf4ef]">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#6d8577]">
                  Date Added
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#14231b]">
                  <Calendar className="h-3.5 w-3.5 text-emerald-700" />
                  {formatDate(plant.dateAdded)}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#6d8577]">
                  Total Scans
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#14231b]">
                  <ScanLine className="h-3.5 w-3.5 text-emerald-700" />
                  {plant.scanCount}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#6d8577]">
                  Last Confidence
                </p>
                <p className="mt-1 text-sm font-semibold text-[#14231b] tabular-nums">
                  {plant.lastConfidence ? formatConfidence(plant.lastConfidence) : '—'}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#6d8577]">
                  Location
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#14231b] truncate">
                  <MapPin className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                  <span className="truncate">{plant.location || 'Greenhouse'}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Prediction History */}
      <section id="history" className="bg-white rounded-2xl border border-[#dce8df] p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold text-[#14231b]">
              Previous Prediction History
            </h3>
            <p className="text-xs text-[#5b7164] mt-0.5">
              Chronological leaf diagnostic scans recorded for {plant.name}
            </p>
          </div>
          <Link
            to={`/detect?plantId=${plant.id}`}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
          >
            + New Leaf Scan
          </Link>
        </div>

        {history.length === 0 ? (
          <EmptyState
            icon={ScanSearch}
            title="No scans recorded for this plant yet"
            description="Upload a leaf photo to run a disease detection scan and build a health timeline."
            action={
              <Link
                to={`/detect?plantId=${plant.id}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1f5139] px-4 py-2 text-xs font-semibold text-white"
              >
                <ScanSearch className="h-4 w-4" />
                Start First Scan
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {history.map((pred) => (
              <PredictionCard
                key={pred.id}
                prediction={pred}
                onSelect={handleOpenPrediction}
              />
            ))}
          </div>
        )}
      </section>

      <ConfirmationDialog
        open={confirmOpen}
        title="Delete Plant Specimen?"
        message={`Are you sure you want to delete "${plant.name}" and all of its scan history from this session?`}
        confirmLabel="Delete Plant"
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
