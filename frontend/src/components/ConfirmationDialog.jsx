import { AlertTriangle, X } from 'lucide-react';

export function ConfirmationDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  const confirmStyles =
    variant === 'danger'
      ? 'bg-rose-600 hover:bg-rose-700 text-white focus:ring-rose-500'
      : 'bg-emerald-700 hover:bg-emerald-800 text-white focus:ring-emerald-600';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1f16]/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-[#dce8df] shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-start justify-between gap-4 p-5 pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-100">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 id="confirm-dialog-title" className="text-base font-semibold text-[#14231b]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1.5 text-[#5b7164] hover:bg-[#edf4ef] hover:text-[#14231b] transition-colors"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="px-5 pb-5 text-sm text-[#4b6356] leading-relaxed">{message}</p>

        <div className="flex items-center justify-end gap-2.5 bg-[#f6faf7] px-5 py-3.5 border-t border-[#dce8df]">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#dce8df] bg-white px-4 py-2 text-sm font-medium text-[#2c4235] hover:bg-[#edf4ef] transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-xl px-4 py-2 text-sm font-medium shadow-xs focus:outline-none focus:ring-2 focus:ring-offset-1 transition-colors ${confirmStyles}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
