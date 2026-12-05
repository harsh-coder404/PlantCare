import { useMemo, useState } from 'react';
import {
  Users,
  Activity,
  Flame,
  Plus,
  Pencil,
  Trash2,
  Search,
  BookOpen,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { usePlantCare } from '../hooks/usePlantCare';
import { StatCard } from '../components/StatCard';
import { ChartCard } from '../components/ChartCard';
import { StatusBadge } from '../components/StatusBadge';
import { DiseaseFormModal } from '../components/DiseaseFormModal';
import { ConfirmationDialog } from '../components/ConfirmationDialog';

export function AdminDashboardPage() {
  const { users, diseases, addDisease, updateDisease, deleteDisease } = usePlantCare();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDisease, setEditingDisease] = useState(null);
  const [diseaseToDelete, setDiseaseToDelete] = useState(null);

  const adminMetrics = useMemo(() => {
    const totalUsers = users.length;
    const totalPredictions = diseases.reduce(
      (sum, item) => sum + (Number(item.detectionCount) || 0),
      0
    );

    const diseasedOnly = diseases.filter(
      (d) => !String(d.disease).toLowerCase().includes('healthy')
    );
    const topDisease =
      diseasedOnly.sort((a, b) => b.detectionCount - a.detectionCount)[0] ||
      diseases[0] ||
      null;

    return {
      totalUsers,
      totalPredictions,
      mostDetectedDisease: topDisease ? topDisease.name : '—',
      mostDetectedCount: topDisease ? topDisease.detectionCount : 0,
      catalogCount: diseases.length,
    };
  }, [users, diseases]);

  const chartData = useMemo(
    () =>
      diseases.map((d) => {
        const lower = String(d.severity || '').toLowerCase();
        let fill = '#10b981';
        if (lower === 'critical') fill = '#ef4444';
        else if (lower === 'moderate') fill = '#f59e0b';
        return {
          name: d.name,
          detections: Number(d.detectionCount) || 0,
          fill,
        };
      }),
    [diseases]
  );

  const filteredDiseases = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return diseases;
    return diseases.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.plant.toLowerCase().includes(q) ||
        d.disease.toLowerCase().includes(q) ||
        (d.pathogen || '').toLowerCase().includes(q)
    );
  }, [diseases, search]);

  const handleOpenAdd = () => {
    setEditingDisease(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (disease) => {
    setEditingDisease(disease);
    setModalOpen(true);
  };

  const handleSaveDisease = (payload) => {
    if (editingDisease) {
      updateDisease(editingDisease.id, payload);
    } else {
      addDisease(payload);
    }
  };

  const handleConfirmDelete = () => {
    if (diseaseToDelete) {
      deleteDisease(diseaseToDelete.id);
      setDiseaseToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Users"
          value={adminMetrics.totalUsers}
          subtitle="Active agronomists & growers"
          icon={Users}
          tone="forest"
        />
        <StatCard
          title="Total Predictions"
          value={adminMetrics.totalPredictions}
          subtitle="Aggregated across disease classes"
          icon={Activity}
          tone="emerald"
        />
        <StatCard
          title="Most Detected Disease"
          value={adminMetrics.mostDetectedDisease}
          subtitle={`${adminMetrics.mostDetectedCount} recorded detections`}
          icon={Flame}
          tone="amber"
        />
        <StatCard
          title="Catalog Classes"
          value={adminMetrics.catalogCount}
          subtitle="Managed plant pathology entries"
          icon={BookOpen}
          tone="slate"
        />
      </div>

      {/* Prediction Distribution Chart */}
      <ChartCard
        title="Prediction Distribution"
        subtitle="Volume of recorded classifications by plant pathology class"
      >
        <div className="h-[270px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 16, left: -10, bottom: 24 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e6efe9" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#4b6356' }}
                axisLine={{ stroke: '#dce8df' }}
                tickLine={false}
                interval={0}
                angle={-12}
                textAnchor="end"
                height={52}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#4b6356' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#f6faf7' }}
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #dce8df',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="detections" name="Detections" radius={[8, 8, 0, 0]} maxBarSize={48}>
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      {/* Disease Management Table */}
      <section className="bg-white rounded-2xl border border-[#dce8df] shadow-xs overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 border-b border-[#edf4ef]">
          <div>
            <h2 className="text-base font-semibold text-[#14231b]">
              Disease Management Catalog
            </h2>
            <p className="text-xs text-[#5b7164] mt-0.5">
              Add, edit, or remove local disease reference entries
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[210px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6d8577]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter diseases..."
                className="w-full rounded-xl border border-[#dce8df] bg-[#f6faf7] pl-9 pr-3.5 py-2 text-xs text-[#14231b] focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1f5139] hover:bg-[#193e2c] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Disease
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f6faf7] border-b border-[#dce8df] text-[11px] font-semibold uppercase tracking-wider text-[#5b7164]">
                <th className="py-3.5 px-5">Class Name</th>
                <th className="py-3.5 px-4">Plant</th>
                <th className="py-3.5 px-4">Pathogen</th>
                <th className="py-3.5 px-4">Severity</th>
                <th className="py-3.5 px-4 text-right">Detections</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf4ef] text-sm">
              {filteredDiseases.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-xs text-[#5b7164]">
                    No disease entries match your filter.
                  </td>
                </tr>
              ) : (
                filteredDiseases.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#f6faf7]/70 transition-colors align-top"
                  >
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-[#14231b]">{item.name}</p>
                      <p className="text-xs text-[#5b7164] line-clamp-1 max-w-xs mt-0.5">
                        {item.description}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex rounded-lg bg-[#edf4ef] px-2.5 py-1 text-xs font-medium text-[#193e2c]">
                        {item.plant}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#4b6356]">
                      {item.pathogen || '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge
                        status={item.severity === 'None' ? 'Healthy' : item.severity}
                      />
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-[#14231b] tabular-nums">
                      {item.detectionCount}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          className="rounded-lg border border-[#dce8df] p-1.5 text-[#4b6356] hover:bg-[#edf4ef] hover:text-[#14231b] transition-colors"
                          title={`Edit ${item.name}`}
                          aria-label={`Edit ${item.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDiseaseToDelete(item)}
                          className="rounded-lg border border-[#dce8df] p-1.5 text-[#4b6356] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                          title={`Delete ${item.name}`}
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Workspace Members Overview (from mockUsers.js) */}
      <section className="bg-white rounded-2xl border border-[#dce8df] shadow-xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[#edf4ef]">
          <h2 className="text-base font-semibold text-[#14231b]">
            Workspace Team Activity
          </h2>
          <p className="text-xs text-[#5b7164] mt-0.5">
            Simulated grower and agronomy team directory (no authentication required)
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f6faf7] border-b border-[#dce8df] text-[11px] font-semibold uppercase tracking-wider text-[#5b7164]">
                <th className="py-3 px-5">Member</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Assigned Plots</th>
                <th className="py-3 px-4 text-right">Scans Logged</th>
                <th className="py-3 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf4ef] text-xs">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#f6faf7]/70">
                  <td className="py-3 px-5">
                    <p className="font-semibold text-[#14231b]">{u.name}</p>
                    <p className="text-[#5b7164]">{u.email}</p>
                  </td>
                  <td className="py-3 px-4 text-[#2c4235] font-medium">{u.role}</td>
                  <td className="py-3 px-4 text-[#4b6356]">{u.assignedPlots}</td>
                  <td className="py-3 px-4 text-right font-semibold text-[#14231b] tabular-nums">
                    {u.scansLogged}
                  </td>
                  <td className="py-3 px-5 text-right">
                    <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                      {u.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <DiseaseFormModal
        open={modalOpen}
        initialDisease={editingDisease}
        onClose={() => {
          setModalOpen(false);
          setEditingDisease(null);
        }}
        onSave={handleSaveDisease}
      />

      <ConfirmationDialog
        open={Boolean(diseaseToDelete)}
        title="Delete Disease Entry?"
        message={
          diseaseToDelete
            ? `Remove "${diseaseToDelete.name}" from the local pathology catalog?`
            : ''
        }
        confirmLabel="Delete Entry"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDiseaseToDelete(null)}
      />
    </div>
  );
}
