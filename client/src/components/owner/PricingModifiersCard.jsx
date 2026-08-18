import { Link } from 'react-router-dom';
import { useAdminConfig } from '../../context/AdminConfigContext.jsx';

function makeCurrencyFormatter(currency) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    maximumFractionDigits: 0
  });
}

function ModifierItem({ label, value, detail }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/50 px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-lg font-bold text-slate-900">{value}</p>
      {detail && <p className="mt-0.5 text-xs text-slate-500">{detail}</p>}
    </div>
  );
}

export default function PricingModifiersCard() {
  const { config, modifiers, loading, loadError } = useAdminConfig();
  const currency = config?.business?.currency || 'USD';
  const fmt = makeCurrencyFormatter(currency);

  const waste = modifiers?.waste_factor;
  const wastePct = waste != null && Number.isFinite(Number(waste)) ? Math.round(Number(waste) * 100) : null;
  const permit = modifiers?.permit_flat_fee;
  const spread = modifiers?.range_spread_pct;

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Pricing Modifiers</h2>
          <p className="mt-0.5 text-sm text-slate-500">Global pricing settings that affect all estimates</p>
        </div>
        <Link
          to="/admin/pricing"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Edit Modifiers
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 px-5 py-5 sm:grid-cols-3">
          <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
        </div>
      ) : loadError ? (
        <p className="px-5 py-5 text-sm text-red-600">{loadError}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 px-5 py-5 sm:grid-cols-3">
          <ModifierItem
            label="Waste Factor"
            value={waste != null ? String(waste) : '—'}
            detail={wastePct != null ? `${wastePct}% material waste` : undefined}
          />
          <ModifierItem
            label="Permit Flat Fee"
            value={permit != null ? fmt.format(permit) : '—'}
            detail={currency}
          />
          <ModifierItem
            label="Range Spread %"
            value={spread != null ? `${spread}%` : '—'}
            detail="Estimate range spread"
          />
        </div>
      )}
    </div>
  );
}