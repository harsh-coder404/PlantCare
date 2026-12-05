import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Sprout,
  ScanSearch,
  ClipboardCheck,
  ShieldCheck,
  Leaf,
  RefreshCw,
  X,
} from 'lucide-react';
import { usePlantCare } from '../hooks/usePlantCare';
import { API_BASE_URL } from '../services/api';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/plants', label: 'My Plants', icon: Sprout },
  { to: '/detect', label: 'Disease Detection', icon: ScanSearch },
  { to: '/result', label: 'Prediction Result', icon: ClipboardCheck },
  { to: '/admin', label: 'Admin Dashboard', icon: ShieldCheck },
];

export function Sidebar({ mobileOpen, onClose }) {
  const { backendStatus, refreshBackendHealth } = usePlantCare();

  const statusMeta = {
    online: {
      dot: 'bg-emerald-400',
      label: 'FastAPI Connected',
      text: 'text-emerald-200',
    },
    offline: {
      dot: 'bg-amber-400',
      label: 'FastAPI Offline',
      text: 'text-amber-200',
    },
    checking: {
      dot: 'bg-slate-400 animate-pulse',
      label: 'Checking API...',
      text: 'text-emerald-100/70',
    },
  }[backendStatus];

  const navContent = (
    <div className="flex h-full flex-col bg-[#112a1e] text-[#eef5f0]">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/10">
        <NavLink
          to="/"
          onClick={onClose}
          className="flex items-center gap-2.5 focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-white leading-none">
              PlantCare
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-widest text-emerald-300/80 mt-1">
              Crop Health Suite
            </span>
          </div>
        </NavLink>

        <button
          type="button"
          onClick={onClose}
          className="lg:hidden rounded-lg p-1.5 text-emerald-100/70 hover:bg-white/10 hover:text-white"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3.5 py-5">
        <p className="px-3 mb-2.5 text-[10px] font-semibold uppercase tracking-widest text-emerald-200/50">
          Workspace
        </p>
        <nav className="space-y-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-emerald-500/20 text-white border border-emerald-400/25 shadow-xs'
                      : 'text-emerald-100/75 hover:bg-white/8 hover:text-white border border-transparent'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Backend API Status Footer */}
      <div className="p-4 border-t border-white/10">
        <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`h-2 w-2 rounded-full shrink-0 ${statusMeta.dot}`} />
              <span className={`text-xs font-medium truncate ${statusMeta.text}`}>
                {statusMeta.label}
              </span>
            </div>
            <button
              type="button"
              onClick={refreshBackendHealth}
              title="Re-check FastAPI health"
              className="rounded-lg p-1 text-emerald-100/60 hover:bg-white/10 hover:text-white transition-colors"
              aria-label="Check API status"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${backendStatus === 'checking' ? 'animate-spin' : ''}`}
              />
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-emerald-100/50 truncate" title={API_BASE_URL}>
            {API_BASE_URL}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {navContent}
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-[#0c1f16]/50 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-64 shadow-2xl">{navContent}</aside>
        </div>
      )}
    </>
  );
}
