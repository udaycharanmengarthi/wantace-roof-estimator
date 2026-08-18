import { useAdminConfig } from '../context/AdminConfigContext.jsx';
import SaveBar from '../components/owner/SaveBar.jsx';

const MODIFIER_FIELDS = [
  {
    key: 'waste_factor',
    label: 'Waste Factor',
    hint: 'Material waste percentage. Enter as a decimal — 0.10 means 10%.',
    placeholder: '0.10'
  },
  {
    key: 'permit_flat_fee',
    label: 'Permit Flat Fee',
    hint: 'Fixed permit fee amount, in the configured currency.',
    placeholder: '350'
  },
  {
    key: 'range_spread_pct',
    label: 'Range Spread %',
    hint: 'Estimate range spread percentage.',
    placeholder: '12'
  }
];

export default function AdminPricingPage() {
  const { modifiers, loading, loadError, updateModifier } = useAdminConfig();

  const inputClass =
    'w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500';

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Pricing Modifiers</h1>
        <p className="mt-1 text-slate-500">
          Global settings that apply to every estimate, in addition to the per-choice prices.
        </p>
      </header>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
          </div>
        </div>
      ) : loadError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">Couldn't load the configuration.</p>
          <p className="mt-1">{loadError}</p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {MODIFIER_FIELDS.map((f) => (
              <label key={f.key} className="block">
                <span className="mb-1 block text-sm font-semibold text-slate-700">{f.label}</span>
                <input
                  type="number"
                  step="any"
                  className={inputClass}
                  placeholder={f.placeholder}
                  value={modifiers[f.key] ?? ''}
                  onChange={(e) => updateModifier(f.key, e.target.value)}
                />
                <span className="mt-1 block text-xs text-slate-400">{f.hint}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <SaveBar />
    </div>
  );
}