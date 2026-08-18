import { useAdminConfig } from '../../context/AdminConfigContext.jsx';

function makeCurrencyFormatter(currency) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    maximumFractionDigits: 0
  });
}
const fmtDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeStyle: 'short' });

function Field({ label, value }) {
  return (
    <div className="border-b border-slate-100 py-3 last:border-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-medium text-slate-800">{value || '—'}</p>
    </div>
  );
}

export default function LeadDetails({ lead, onBack }) {
  const { config } = useAdminConfig();
  const fmt = makeCurrencyFormatter(config?.business?.currency);
  const answers = Object.entries(lead.answers || {});

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{lead.name}</h2>
          <p className="text-sm text-slate-500">Captured {fmtDate.format(new Date(lead.captured_at))}</p>
        </div>
        <button
          onClick={onBack}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          ← Back to all leads
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold text-slate-700">Contact</h3>
          <Field label="Name" value={lead.name} />
          <Field label="Phone" value={lead.phone} />
          <Field label="Email" value={lead.email} />
          <Field label="Config version" value={`v${lead.config_version}`} />
        </div>

        <div>
          <h3 className="mb-2 text-sm font-semibold text-slate-700">Estimate</h3>
          <div className="rounded-lg bg-blue-50 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              Estimated range
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {fmt.format(lead.estimate_low)} – {fmt.format(lead.estimate_high)}
            </p>
          </div>

          <div className="mt-4">
            <h3 className="mb-2 text-sm font-semibold text-slate-700">Answers</h3>
            {answers.length === 0 ? (
              <p className="text-sm text-slate-500">No answers recorded.</p>
            ) : (
              <div>
                {answers.map(([key, value]) => (
                  <Field key={key} label={key} value={String(value)} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}