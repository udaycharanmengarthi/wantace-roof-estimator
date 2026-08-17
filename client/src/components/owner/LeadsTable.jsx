import { useEffect, useState } from 'react';
import { apiClient } from '../../services/api.js';

function AnswersBlock({ answers }) {
  return (
    <details className="text-slate-600">
      <summary className="cursor-pointer select-none text-xs font-semibold text-slate-500">
        View answers
      </summary>
      <pre className="mt-1 max-h-40 overflow-auto rounded bg-slate-50 p-2 text-xs whitespace-pre-wrap break-words">
        {JSON.stringify(answers, null, 2)}
      </pre>
    </details>
  );
}

export default function LeadsTable() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .getLeads()
      .then((data) => {
        if (!cancelled) setLeads(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-slate-200 bg-white py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-slate-700" />
        <span className="ml-3 text-sm text-slate-500">Loading leads…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        <p className="font-semibold">Couldn't load leads.</p>
        <p className="mt-1">{error}</p>
      </div>
    );
  }

  if (leads.length === 0) {
    return <p className="py-4 text-slate-500">No leads yet.</p>;
  }

  const fmt = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  });
  const fmtDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <div className="relative isolate">
      {/* Mobile: stacked cards */}
      <ul className="space-y-3 sm:hidden">
        {leads.map((lead) => (
          <li key={lead._id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">{lead.name}</p>
                <p className="mt-0.5 truncate text-sm text-slate-600">{lead.email}</p>
                <p className="text-sm text-slate-600">{lead.phone}</p>
              </div>
              <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                v{lead.config_version}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-md bg-slate-50 px-3 py-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Estimate
              </span>
              <span className="font-semibold text-slate-900">
                {fmt.format(lead.estimate_low)} – {fmt.format(lead.estimate_high)}
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Captured {fmtDate.format(new Date(lead.captured_at))}
            </p>
            <div className="mt-2">
              <AnswersBlock answers={lead.answers} />
            </div>
          </li>
        ))}
      </ul>

      {/* Desktop: table */}
      <div className="hidden overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm sm:block">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Captured</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Config</th>
              <th className="px-4 py-3">Estimate</th>
              <th className="px-4 py-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.map((lead) => (
              <tr key={lead._id} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {fmtDate.format(new Date(lead.captured_at))}
                </td>
                <td className="px-4 py-3 font-medium text-slate-900">{lead.name}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">{lead.phone}</td>
                <td className="px-4 py-3 text-slate-600">{lead.email}</td>
                <td className="px-4 py-3 text-slate-600">v{lead.config_version}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-900">
                  {fmt.format(lead.estimate_low)} – {fmt.format(lead.estimate_high)}
                </td>
                <td className="px-4 py-3">
                  <AnswersBlock answers={lead.answers} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}