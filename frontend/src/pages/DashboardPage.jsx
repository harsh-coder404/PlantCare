import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sprout,
  ScanLine,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import { usePlantCare } from '../hooks/usePlantCare';
import { StatCard } from '../components/StatCard';
import { ChartCard } from '../components/ChartCard';
import { PredictionCard } from '../components/PredictionCard';
import { EmptyState } from '../components/EmptyState';
import {
  WEEKLY_SCAN_ACTIVITY,
  DISEASE_DISTRIBUTION_SERIES,
} from '../data/mockDashboardStats';
import { isHealthyStatus } from '../utils/formatters';

const SPECIES_COLORS = ['#059669', '#1f5139', '#34d399', '#047857'];

export function DashboardPage() {
  const { plants, predictions, setLatestPrediction } = usePlantCare();
  const navigate = useNavigate();

  const metrics = useMemo(() => {
    const totalPlants = plants.length;
    const totalScans = predictions.length;
    const healthyScans = predictions.filter((p) => isHealthyStatus(p.disease)).length;
    const diseasedScans = totalScans - healthyScans;

    const speciesMap = plants.reduce((acc, plant) => {
      acc[plant.species] = (acc[plant.species] || 0) + 1;
      return acc;
    }, {});

    const plantDistribution = Object.entries(speciesMap).map(([name, value], index) => ({
      name,
      value,
      color: SPECIES_COLORS[index % SPECIES_COLORS.length],
    }));

    return {
      totalPlants,
      totalScans,
      healthyScans,
      diseasedScans,
      plantDistribution,
    };
  }, [plants, predictions]);

  const recentPredictions = useMemo(() => predictions.slice(0, 5), [predictions]);

  const handleOpenPrediction = (prediction) => {
    setLatestPrediction(prediction);
    navigate('/result');
  };

  return (
    <div className="space-y-6">
      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Plants"
          value={metrics.totalPlants}
          subtitle="Active monitored specimens"
          icon={Sprout}
          tone="forest"
        />
        <StatCard
          title="Total Disease Scans"
          value={metrics.totalScans}
          subtitle="Recorded leaf evaluations"
          icon={ScanLine}
          tone="emerald"
        />
        <StatCard
          title="Healthy Scans"
          value={metrics.healthyScans}
          subtitle="No foliar pathogens detected"
          icon={ShieldCheck}
          tone="emerald"
        />
        <StatCard
          title="Diseased Scans"
          value={metrics.diseasedScans}
          subtitle="Blight cases flagged for care"
          icon={AlertTriangle}
          tone="amber"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChartCard
          title="Disease Distribution"
          subtitle="Historical scan counts across supported Tomato & Potato classes"
          className="lg:col-span-2"
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={DISEASE_DISTRIBUTION_SERIES}
                margin={{ top: 8, right: 12, left: -12, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e6efe9" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#4b6356' }}
                  axisLine={{ stroke: '#dce8df' }}
                  tickLine={false}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={48}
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
                    boxShadow: '0 4px 16px rgba(12, 31, 22, 0.08)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Scans" radius={[8, 8, 0, 0]} maxBarSize={44}>
                  {DISEASE_DISTRIBUTION_SERIES.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Plant Distribution"
          subtitle="Breakdown of registered crops by species"
        >
          {metrics.plantDistribution.length === 0 ? (
            <div className="flex h-[260px] items-center justify-center text-xs text-[#5b7164]">
              Add plants in My Plants to see species distribution.
            </div>
          ) : (
            <div className="flex flex-col h-[260px]">
              <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={metrics.plantDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={84}
                      paddingAngle={4}
                    >
                      {metrics.plantDistribution.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #dce8df',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2 border-t border-[#edf4ef]">
                {metrics.plantDistribution.map((item) => (
                  <div key={item.name} className="flex items-center gap-2 text-xs">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-medium text-[#14231b]">{item.name}</span>
                    <span className="text-[#5b7164]">({item.value})</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Bottom Row: Recent Predictions + Weekly Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <section className="lg:col-span-3 bg-white rounded-2xl border border-[#dce8df] p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#14231b]">Recent Predictions</h2>
              <p className="text-xs text-[#5b7164] mt-0.5">
                Click any scan record to inspect full diagnostic guidance
              </p>
            </div>
            <Link
              to="/detect"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              <span>Run Scan</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentPredictions.length === 0 ? (
            <EmptyState
              title="No predictions logged yet"
              description="Upload a tomato or potato leaf image on the Disease Detection page to record your first prediction."
              action={
                <Link
                  to="/detect"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1f5139] px-4 py-2 text-xs font-semibold text-white"
                >
                  Start Leaf Scan
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {recentPredictions.map((pred) => (
                <PredictionCard
                  key={pred.id}
                  prediction={pred}
                  onSelect={handleOpenPrediction}
                />
              ))}
            </div>
          )}
        </section>

        <ChartCard
          title="Weekly Scan Activity"
          subtitle="Healthy vs. diseased foliage classifications over 7 days"
          className="lg:col-span-2"
        >
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={WEEKLY_SCAN_ACTIVITY}
                margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="healthyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="diseasedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6efe9" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: '#4b6356' }}
                  axisLine={{ stroke: '#dce8df' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#4b6356' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #dce8df',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="healthy"
                  name="Healthy"
                  stroke="#059669"
                  strokeWidth={2}
                  fill="url(#healthyGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="diseased"
                  name="Diseased"
                  stroke="#d97706"
                  strokeWidth={2}
                  fill="url(#diseasedGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
