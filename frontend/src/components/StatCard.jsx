export function StatCard({ title, value, subtitle, icon: Icon, trend, tone = 'emerald' }) {
  const toneMap = {
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    forest: 'bg-[#edf4ef] text-[#1f5139] border-[#dce8df]',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    rose: 'bg-rose-50 text-rose-700 border-rose-100',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  return (
    <div className="bg-white rounded-2xl border border-[#dce8df] p-5 shadow-xs hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-[#5b7164]">
            {title}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#14231b] tabular-nums">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
              toneMap[tone] || toneMap.emerald
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          {subtitle && <span className="text-[#5b7164] truncate">{subtitle}</span>}
          {trend && (
            <span className="font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0">
              {trend}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
