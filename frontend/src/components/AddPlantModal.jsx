import { useState } from 'react';
import { X, Sprout, Upload } from 'lucide-react';
import { PLANT_PRESET_IMAGES } from '../data/mockPlants';
import { SUPPORTED_PLANT_SPECIES } from '../data/mockDiseases';

export function AddPlantModal({ open, onClose, onAdd }) {
  const [name, setName] = useState('');
  const [species, setSpecies] = useState('Tomato');
  const [cultivar, setCultivar] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedImage, setSelectedImage] = useState(PLANT_PRESET_IMAGES[0].src);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedImage(reader.result);
        setError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Plant name is required.');
      return;
    }

    onAdd({
      name,
      species,
      cultivar,
      location,
      notes,
      image: selectedImage,
    });

    setName('');
    setSpecies('Tomato');
    setCultivar('');
    setLocation('');
    setNotes('');
    setSelectedImage(PLANT_PRESET_IMAGES[0].src);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1f16]/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-plant-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-[#dce8df] shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#dce8df]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <h2 id="add-plant-title" className="text-base font-semibold text-[#14231b]">
                Register New Plant
              </h2>
              <p className="text-xs text-[#5b7164]">Add a specimen to your monitored inventory</p>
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
                Plant Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Tomato Plant 3"
                className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] px-3.5 py-2 text-sm text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2c4235] mb-1.5">
                Species
              </label>
              <select
                value={species}
                onChange={(e) => {
                  const next = e.target.value;
                  setSpecies(next);
                  const match = PLANT_PRESET_IMAGES.find((img) => img.species === next);
                  if (match) setSelectedImage(match.src);
                }}
                className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] px-3.5 py-2 text-sm text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none"
              >
                {SUPPORTED_PLANT_SPECIES.map((sp) => (
                  <option key={sp.value} value={sp.value}>
                    {sp.value}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#2c4235] mb-1.5">
                Cultivar / Variety
              </label>
              <input
                type="text"
                value={cultivar}
                onChange={(e) => setCultivar(e.target.value)}
                placeholder="e.g., Roma VF"
                className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] px-3.5 py-2 text-sm text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2c4235] mb-1.5">
                Plot / Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Greenhouse Bay B"
                className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] px-3.5 py-2 text-sm text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-[#2c4235]">Plant Photo</label>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:text-emerald-800 cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload custom photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {PLANT_PRESET_IMAGES.map((preset) => {
                const active = selectedImage === preset.src;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setSelectedImage(preset.src)}
                    className={`relative rounded-xl overflow-hidden border-2 text-left transition-all ${
                      active
                        ? 'border-emerald-600 ring-2 ring-emerald-100'
                        : 'border-[#dce8df] hover:border-[#a7c4b1]'
                    }`}
                  >
                    <img
                      src={preset.src}
                      alt={preset.label}
                      className="h-20 w-full object-cover"
                    />
                    <span className="block bg-white px-2 py-1 text-[11px] font-medium text-[#14231b] truncate">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2c4235] mb-1.5">
              Care Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional soil, watering, or observation notes..."
              className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] px-3.5 py-2 text-sm text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none resize-none"
            />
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
              Add Plant
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
