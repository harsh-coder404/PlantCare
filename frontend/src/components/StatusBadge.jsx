import { CheckCircle2, AlertTriangle, AlertOctagon, Clock } from 'lucide-react';

export function StatusBadge({ status, size = 'sm' }) {
  const normalized = String(status || '').toLowerCase();

  let styles = 'bg-slate-100 text-slate-700 border-slate-200';
  let Icon = Clock;

  if (normalized.includes('healthy')) {
    styles = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    Icon = CheckCircle2;
  } else if (normalized.includes('late blight') || normalized.includes('critical')) {
    styles = 'bg-rose-50 text-rose-700 border-rose-200';
    Icon = AlertOctagon;
  } else if (
    normalized.includes('early blight') ||
    normalized.includes('blight') ||
    normalized.includes('moderate') ||
    normalized.includes('warning')
  ) {
    styles = 'bg-amber-50 text-amber-800 border-amber-200';
    Icon = AlertTriangle;
  }

  const sizeClass =
    size === 'md'
      ? 'px-3 py-1 text-xs font-semibold gap-1.5'
      : 'px-2.5 py-0.5 text-[11px] font-medium gap-1';

  return (
    <span
      className={`inline-flex items-center rounded-full border ${styles} ${sizeClass} whitespace-nowrap`}
    >
      <Icon className={size === 'md' ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
      <span>{status || 'Pending'}</span>
    </span>
  );
}
