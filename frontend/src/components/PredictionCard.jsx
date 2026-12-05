import { Calendar, Sparkles, Cpu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from './StatusBadge';
import { formatConfidence, formatDateTime } from '../utils/formatters';

export function PredictionCard({ prediction, onSelect, compact = false }) {
  const content = (
    <div className="group flex items-center gap-3.5 rounded-xl border border-[#dce8df] bg-white p-3.5 hover:border-emerald-300 hover:shadow-xs transition-all duration-150">
      <img
        src={prediction.image}
        alt={`${prediction.plant} leaf`}
        className="h-14 w-14 rounded-xl object-cover bg-[#edf4ef] border border-[#dce8df] shrink-0"
      />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h4 className="text-sm font-semibold text-[#14231b] truncate">
              {prediction.plantName || `${prediction.plant} Specimen`}
            </h4>
            <span className="text-[11px] font-medium text-[#5b7164] bg-[#f6faf7] px-2 py-0.5 rounded-md border border-[#dce8df]">
              {prediction.plant}
            </span>
          </div>
          <StatusBadge status={prediction.disease} />
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5b7164]">
          <span className="font-medium text-[#1f5139] tabular-nums">
            Confidence: {formatConfidence(prediction.confidence)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {formatDateTime(prediction.createdAt)}
          </span>
          {!compact && (
            <span
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                prediction.is_mock
                  ? 'bg-slate-100 text-slate-600'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {prediction.is_mock ? (
                <>
                  <Sparkles className="h-2.5 w-2.5" />
                  Mock
                </>
              ) : (
                <>
                  <Cpu className="h-2.5 w-2.5" />
                  CNN Model
                </>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );

  if (onSelect) {
    return (
      <button
        type="button"
        onClick={() => onSelect(prediction)}
        className="w-full text-left block focus:outline-none focus:ring-2 focus:ring-emerald-600 rounded-xl"
      >
        {content}
      </button>
    );
  }

  return (
    <Link to={`/plants/${prediction.plantId}`} className="block">
      {content}
    </Link>
  );
}
