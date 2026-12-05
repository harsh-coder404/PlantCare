import { Calendar, ScanLine, Trash2, ArrowUpRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from './StatusBadge';
import { formatDate } from '../utils/formatters';

export function PlantCard({ plant, onDelete }) {
  return (
    <article className="group bg-white rounded-2xl border border-[#dce8df] overflow-hidden shadow-xs hover:shadow-md hover:border-[#b9d2c0] transition-all duration-200 flex flex-col">
      <Link to={`/plants/${plant.id}`} className="relative block h-48 overflow-hidden bg-[#edf4ef]">
        <img
          src={plant.image}
          alt={plant.name}
          className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center rounded-lg bg-[#0c1f16]/75 backdrop-blur-xs px-2.5 py-1 text-[11px] font-medium text-white">
            {plant.species}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <StatusBadge status={plant.lastPrediction} />
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              to={`/plants/${plant.id}`}
              className="text-base font-semibold text-[#14231b] hover:text-emerald-700 transition-colors line-clamp-1"
            >
              {plant.name}
            </Link>
            <p className="text-xs text-[#5b7164] mt-0.5 truncate">{plant.cultivar || plant.species}</p>
          </div>
        </div>

        {plant.location && (
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-[#5b7164]">
            <MapPin className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
            <span className="truncate">{plant.location}</span>
          </div>
        )}

        <div className="mt-4 pt-3.5 border-t border-[#edf4ef] grid grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-[#4b6356]">
            <Calendar className="h-3.5 w-3.5 text-[#6d8577]" />
            <span>{formatDate(plant.dateAdded)}</span>
          </div>
          <div className="flex items-center justify-end gap-1.5 font-medium text-[#14231b]">
            <ScanLine className="h-3.5 w-3.5 text-emerald-700" />
            <span>
              {plant.scanCount} {plant.scanCount === 1 ? 'scan' : 'scans'}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <Link
            to={`/plants/${plant.id}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#edf4ef] hover:bg-emerald-700 hover:text-white text-[#193e2c] px-3 py-2 text-xs font-semibold transition-colors"
          >
            <span>View Details</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => onDelete(plant)}
            className="inline-flex items-center justify-center rounded-xl border border-[#dce8df] p-2 text-[#5b7164] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition-colors"
            title={`Delete ${plant.name}`}
            aria-label={`Delete ${plant.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
