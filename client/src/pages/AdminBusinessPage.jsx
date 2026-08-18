import { useAdminConfig } from '../context/AdminConfigContext.jsx';

function InfoItem({ label, value }) {
  return (
    <div className="border-b border-slate-100 py-3 last:border-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-medium text-slate-800">{value || '—'}</p>
    </div>
  );
}

export default function AdminBusinessPage() {
  const { config, loading, loadError } = useAdminConfig();

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Business Information</h1>
        <p className="mt-1 text-slate-500">
          The company details shown on estimates and to customers.
        </p>
      </header>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="space-y-3">
            <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-1/4 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
      ) : loadError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">Couldn't load the configuration.</p>
          <p className="mt-1">{loadError}</p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <InfoItem label="Business name" value={config?.business?.name} />
          <InfoItem label="Service region" value={config?.business?.region} />
          <InfoItem label="Currency" value={config?.business?.currency} />
          <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
            These details are read-only. To update them, please contact your developer.
          </p>
        </div>
      )}
    </div>
  );
}