import { Loader2 } from 'lucide-react';

export function LoadingIndicator({
  title = 'Analyzing Leaf Sample...',
  description = 'Sending image to the PlantCare diagnostic API for classification.',
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50/60 p-8 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-xs border border-emerald-100">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-700" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-[#14231b]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[#4b6356] leading-relaxed">{description}</p>
    </div>
  );
}
