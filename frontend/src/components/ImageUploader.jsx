import { useRef, useState } from 'react';
import { UploadCloud, RefreshCw, Trash2, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { validateLeafImage, formatFileSize } from '../utils/validators';

export function ImageUploader({ file, previewUrl, error, onFileSelect, onRemove, disabled = false }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files) => {
    if (!files || files.length === 0 || disabled) return;
    const selected = files[0];
    const validation = validateLeafImage(selected);
    onFileSelect(selected, validation);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const openFilePicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
        className="hidden"
        aria-label="Upload leaf image"
      />

      {!previewUrl ? (
        <div
          onClick={openFilePicker}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openFilePicker();
            }
          }}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center cursor-pointer transition-all duration-150 ${
            isDragging
              ? 'border-emerald-600 bg-emerald-50/70'
              : error
              ? 'border-rose-300 bg-rose-50/30 hover:border-rose-400'
              : 'border-[#c5d6ca] bg-[#f6faf7] hover:border-emerald-600 hover:bg-emerald-50/30'
          } ${disabled ? 'opacity-60 pointer-events-none' : ''}`}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white border border-[#dce8df] text-emerald-700 shadow-xs">
            <UploadCloud className="h-7 w-7" />
          </div>
          <p className="mt-4 text-sm font-semibold text-[#14231b]">
            Drop a leaf photograph here, or{' '}
            <span className="text-emerald-700 underline underline-offset-2">browse files</span>
          </p>
          <p className="mt-1.5 text-xs text-[#5b7164]">
            Supports JPG, PNG, or WEBP up to 5 MB · Use clear, well-lit leaf close-ups
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#dce8df] bg-[#f6faf7] overflow-hidden">
          <div className="relative flex items-center justify-center bg-[#0c1f16]/5 p-4">
            <img
              src={previewUrl}
              alt="Selected leaf preview"
              className="max-h-72 w-auto rounded-xl object-contain shadow-xs"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3 border-t border-[#dce8df]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <ImageIcon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#14231b] truncate max-w-[220px]">
                  {file?.name || 'Leaf image'}
                </p>
                {file?.size !== undefined && (
                  <p className="text-[11px] text-[#5b7164]">{formatFileSize(file.size)}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openFilePicker}
                disabled={disabled}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce8df] bg-white px-3 py-1.5 text-xs font-medium text-[#193e2c] hover:bg-[#edf4ef] disabled:opacity-50 transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Replace
              </button>
              <button
                type="button"
                onClick={onRemove}
                disabled={disabled}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
