import { useMemo, useState } from 'react';
import { Plus, Search, Sprout } from 'lucide-react';
import { usePlantCare } from '../hooks/usePlantCare';
import { PlantCard } from '../components/PlantCard';
import { AddPlantModal } from '../components/AddPlantModal';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { EmptyState } from '../components/EmptyState';

export function MyPlantsPage() {
  const { plants, addPlant, deletePlant } = usePlantCare();
  const [search, setSearch] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('All');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [plantToDelete, setPlantToDelete] = useState(null);

  const filteredPlants = useMemo(() => {
    const query = search.trim().toLowerCase();
    return plants.filter((plant) => {
      const matchesSpecies = speciesFilter === 'All' || plant.species === speciesFilter;
      const matchesQuery =
        !query ||
        plant.name.toLowerCase().includes(query) ||
        plant.species.toLowerCase().includes(query) ||
        (plant.cultivar || '').toLowerCase().includes(query) ||
        (plant.location || '').toLowerCase().includes(query);
      return matchesSpecies && matchesQuery;
    });
  }, [plants, search, speciesFilter]);

  const handleConfirmDelete = () => {
    if (plantToDelete) {
      deletePlant(plantToDelete.id);
      setPlantToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl border border-[#dce8df] p-4 shadow-xs">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6d8577]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search plants, cultivars, or plots..."
              className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] pl-9 pr-3.5 py-2 text-sm text-[#14231b] placeholder:text-[#7c9285] focus:bg-white focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="inline-flex rounded-xl border border-[#dce8df] bg-[#f6faf7] p-1">
            {['All', 'Tomato', 'Potato'].map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpeciesFilter(sp)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  speciesFilter === sp
                    ? 'bg-white text-[#14231b] shadow-xs'
                    : 'text-[#5b7164] hover:text-[#14231b]'
                }`}
              >
                {sp}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1f5139] hover:bg-[#193e2c] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add Plant</span>
        </button>
      </div>

      {/* Grid */}
      {filteredPlants.length === 0 ? (
        <EmptyState
          icon={Sprout}
          title={plants.length === 0 ? 'No plants registered yet' : 'No matching plants found'}
          description={
            plants.length === 0
              ? 'Add your first tomato or potato plant to begin tracking leaf scans and disease history.'
              : 'Try adjusting your search keywords or species filter.'
          }
          action={
            plants.length === 0 ? (
              <button
                type="button"
                onClick={() => setIsAddOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1f5139] px-4 py-2 text-sm font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
                Add Plant
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSpeciesFilter('All');
                }}
                className="rounded-xl border border-[#dce8df] bg-white px-4 py-2 text-xs font-semibold text-[#193e2c] hover:bg-[#edf4ef]"
              >
                Reset Filters
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPlants.map((plant) => (
            <PlantCard key={plant.id} plant={plant} onDelete={setPlantToDelete} />
          ))}
        </div>
      )}

      <AddPlantModal
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={addPlant}
      />

      <ConfirmationDialog
        open={Boolean(plantToDelete)}
        title="Delete Plant Specimen?"
        message={
          plantToDelete
            ? `Are you sure you want to remove "${plantToDelete.name}" and its ${plantToDelete.scanCount} associated scan record(s)? This action only modifies local session state.`
            : ''
        }
        confirmLabel="Delete Plant"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPlantToDelete(null)}
      />
    </div>
  );
}
