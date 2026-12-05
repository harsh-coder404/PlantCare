import { Menu, ScanSearch } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const PAGE_META = [
  {
    match: (path) => path === '/',
    title: 'Dashboard',
    subtitle: 'Overview of monitored plants, scan volume, and disease trends',
  },
  {
    match: (path) => path === '/plants',
    title: 'My Plants',
    subtitle: 'Manage active greenhouse and field specimens',
  },
  {
    match: (path) => path.startsWith('/plants/'),
    title: 'Plant Details',
    subtitle: 'Specimen profile and historical leaf diagnostic scans',
  },
  {
    match: (path) => path === '/detect',
    title: 'Disease Detection',
    subtitle: 'Upload a leaf photograph for automated classification',
  },
  {
    match: (path) => path === '/result',
    title: 'Prediction Result',
    subtitle: 'Diagnostic classification, symptoms, and prevention guidance',
  },
  {
    match: (path) => path === '/admin',
    title: 'Admin Dashboard',
    subtitle: 'Workspace analytics and plant pathology reference catalog',
  },
];

export function Header({ onOpenMenu }) {
  const location = useLocation();
  const currentMeta =
    PAGE_META.find((item) => item.match(location.pathname)) || PAGE_META[0];

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#dce8df] bg-white/90 backdrop-blur-md px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          className="lg:hidden rounded-xl border border-[#dce8df] p-2 text-[#193e2c] hover:bg-[#edf4ef] transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-bold text-[#14231b] truncate">
            {currentMeta.title}
          </h1>
          <p className="hidden sm:block text-xs text-[#5b7164] truncate">
            {currentMeta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {location.pathname !== '/detect' && (
          <Link
            to="/detect"
            className="inline-flex items-center gap-2 rounded-xl bg-[#1f5139] hover:bg-[#193e2c] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors"
          >
            <ScanSearch className="h-4 w-4" />
            <span>New Leaf Scan</span>
          </Link>
        )}
      </div>
    </header>
  );
}
