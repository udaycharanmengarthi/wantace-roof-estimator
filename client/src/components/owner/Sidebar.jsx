import { NavLink } from 'react-router-dom';
import { useAdminConfig } from '../../context/AdminConfigContext.jsx';

const iconProps = {
  className: 'h-5 w-5',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  viewBox: '0 0 24 24',
  'aria-hidden': 'true'
};

function Icon({ children }) {
  return <svg {...iconProps}>{children}</svg>;
}

const icons = {
  home: (
    <Icon>
      <path d="M3 10.5 12 3l9 7.5M5 9.5V21h14V9.5" />
      <path d="M9 21v-6h6v6" />
    </Icon>
  ),
  questions: (
    <Icon>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 8h6M9 12h6M9 16h4" />
    </Icon>
  ),
  pricing: (
    <Icon>
      <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" />
      <circle cx="7.5" cy="7.5" r="1.5" fill="currentColor" stroke="none" />
    </Icon>
  ),
  business: (
    <Icon>
      <rect x="4" y="3" width="16" height="18" rx="1.5" />
      <path d="M9 7h1M14 7h1M9 11h1M14 11h1M10 21v-3h4v3" />
    </Icon>
  ),
  leads: (
    <Icon>
      <path d="M20 6H4a1 1 0 0 0-1 1v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7a1 1 0 0 0-1-1Z" />
      <path d="M3 13h4l2 2h6l2-2h4" />
    </Icon>
  )
};

const NAV_SECTIONS = [
  { type: 'link', to: '/admin/dashboard', label: 'Dashboard', icon: icons.home, end: true },
  { type: 'heading', label: 'Configuration' },
  { type: 'link', to: '/admin/questions', label: 'Questions', icon: icons.questions },
  { type: 'link', to: '/admin/pricing', label: 'Pricing Modifiers', icon: icons.pricing },
  { type: 'link', to: '/admin/business', label: 'Business Information', icon: icons.business },
  { type: 'heading', label: 'Leads' },
  { type: 'link', to: '/admin/leads', label: 'All Leads', icon: icons.leads }
];

function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(dateStr));
  } catch {
    return '—';
  }
}

export default function Sidebar({ open, onClose }) {
  const { config } = useAdminConfig();
  const version = config?.config_version;
  const updatedAt = config?.updatedAt;

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#111C2E] transition-transform duration-200 ${
        open ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0`}
    >
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M3 10.5 12 3l9 7.5M5 9.5V21h14V9.5" />
            <path d="M9 21v-6h6v6" />
          </svg>
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-white">Northline</p>
          <p className="truncate text-xs text-slate-400">Roofing &amp; Exteriors</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_SECTIONS.map((item, i) =>
          item.type === 'heading' ? (
            <p
              key={`h-${i}`}
              className="px-3 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              {item.label}
            </p>
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          )
        )}
      </nav>

      <div className="border-t border-white/10 px-5 py-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Configuration</p>
        <p className="mt-1 text-sm font-bold text-white">{version != null ? `v${version}` : '—'}</p>
        <p className="mt-1 text-xs text-slate-400">Last updated {formatDate(updatedAt)}</p>
      </div>
    </aside>
  );
}