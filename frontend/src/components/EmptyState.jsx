import { Sprout } from 'lucide-react';

export function EmptyState({
  icon: Icon = Sprout,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#c5d6ca] bg-white/80 px-6 py-12 text-center ${className}`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf4ef] text-[#1f5139]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#14231b]">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-[#5b7164] leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
