export function ChartCard({ title, subtitle, action, children, className = '' }) {
  return (
    <section
      className={`bg-white rounded-2xl border border-[#dce8df] p-5 sm:p-6 shadow-xs flex flex-col ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h2 className="text-base font-semibold text-[#14231b]">{title}</h2>
          {subtitle && <p className="text-xs text-[#5b7164] mt-0.5">{subtitle}</p>}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div className="flex-1 w-full min-h-[240px]">{children}</div>
    </section>
  );
}
