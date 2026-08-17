import { useEffect, useState } from 'react';
import { apiClient } from '../../services/api.js';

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
    return <p className="py-4 text-slate-500">Loading leads…</p>;
  }

  if (error) {
    return <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>;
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
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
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
                <details className="text-slate-600">
                  <summary className="cursor-pointer select-none">Answers</summary>
                  <pre className="mt-1 max-h-40 overflow-auto rounded bg-slate-50 p-2 text-xs">
                    {JSON.stringify(lead.answers, null, 2)}
                  </pre>
                </details>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}