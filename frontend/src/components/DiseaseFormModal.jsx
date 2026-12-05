import { useEffect, useState } from 'react';
import { X, ShieldAlert } from 'lucide-react';

const EMPTY_FORM = {
  name: '',
  plant: 'Tomato',
  disease: '',
  severity: 'Moderate',
  pathogen: '',
  detectionCount: 0,
  description: '',
  symptomsText: '',
  preventionText: '',
};

export function DiseaseFormModal({ open, initialDisease, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialDisease) {
      setForm({
        name: initialDisease.name || '',
        plant: initialDisease.plant || 'Tomato',
        disease: initialDisease.disease || '',
        severity: initialDisease.severity || 'Moderate',
        pathogen: initialDisease.pathogen || '',
        detectionCount: initialDisease.detectionCount ?? 0,
        description: initialDisease.description || '',
        symptomsText: (initialDisease.symptoms || []).join('\n'),
        preventionText: (initialDisease.prevention || []).join('\n'),
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setError('');
  }, [initialDisease, open]);

  if (!open) return null;

  const isEditing = Boolean(initialDisease);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.disease.trim() || !form.description.trim()) {
      setError('Class name, condition label, and description are required.');
      return;
    }

    const symptoms = form.symptomsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const prevention = form.preventionText
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean);

    onSave({
      name: form.name,
      plant: form.plant,
      disease: form.disease,
      severity: form.severity,
      pathogen: form.pathogen,
      detectionCount: Number(form.detectionCount) || 0,
      description: form.description,
      symptoms,
      prevention,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1f16]/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="disease-modal-title"
    >
      <div className="w-full max-w-xl rounded-2xl bg-white border border-[#dce8df] shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#dce8df]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf4ef] text-[#1f5139]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h2 id="disease-modal-title" className="text-base font-semibold text-[#14231b]">
                {isEditing ? 'Edit Disease Classification' : 'Add Disease Classification'}
              </h2>
              <p className="text-xs text-[#5b7164]">
                Manage plant pathology metadata in the local knowledge base
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#5b7164] hover:bg-[#edf4ef] hover:text-[#14231b] transition-colors"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#2c4235] mb-1.5">
                Classification Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Tomato Septoria Leaf Spot"
                className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] px-3.5 py-2 text-sm text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2c4235] mb-1.5">
                Condition / Disease <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.disease}
                onChange={(e) => setForm({ ...form, disease: e.target.value })}
                placeholder="e.g., Septoria Leaf Spot"
                className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] px-3.5 py-2 text-sm text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#2c4235] mb-1.5">
                Plant Type
              </label>
              <select
                value={form.plant}
                onChange={(e) => setForm({ ...form, plant: e.target.value })}
                className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] px-3.5 py-2 text-sm text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none"
              >
                <option value="Tomato">Tomato</option>
                <option value="Potato">Potato</option>
                <option value="Pepper">Pepper</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2c4235] mb-1.5">
                Severity
              </label>
              <select
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
                className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] px-3.5 py-2 text-sm text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none"
              >
                <option value="None">None (Healthy)</option>
                <option value="Moderate">Moderate</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2c4235] mb-1.5">
                Logged Detections
              </label>
              <input
                type="number"
                min={0}
                value={form.detectionCount}
                onChange={(e) => setForm({ ...form, detectionCount: e.target.value })}
                className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] px-3.5 py-2 text-sm text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2c4235] mb-1.5">
              Causal Pathogen
            </label>
            <input
              type="text"
              value={form.pathogen}
              onChange={(e) => setForm({ ...form, pathogen: e.target.value })}
              placeholder="e.g., Septoria lycopersici (Fungus)"
              className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] px-3.5 py-2 text-sm text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2c4235] mb-1.5">
              Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Concise agronomic summary of this condition..."
              className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] px-3.5 py-2 text-sm text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#2c4235] mb-1.5">
                Symptoms (one per line)
              </label>
              <textarea
                rows={3}
                value={form.symptomsText}
                onChange={(e) => setForm({ ...form, symptomsText: e.target.value })}
                placeholder="Circular spots with gray centers&#10;Lower leaf yellowing"
                className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] px-3.5 py-2 text-xs text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2c4235] mb-1.5">
                Prevention Guidance (one per line)
              </label>
              <textarea
                rows={3}
                value={form.preventionText}
                onChange={(e) => setForm({ ...form, preventionText: e.target.value })}
                placeholder="Remove infected foliage&#10;Mulch base of plants"
                className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] px-3.5 py-2 text-xs text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none resize-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#dce8df]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#dce8df] bg-white px-4 py-2 text-sm font-medium text-[#2c4235] hover:bg-[#edf4ef] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#1f5139] hover:bg-[#193e2c] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors"
            >
              {isEditing ? 'Save Changes' : 'Add Disease'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
