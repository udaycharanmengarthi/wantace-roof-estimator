import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../../services/api.js';
import { useAdminConfig } from '../../context/AdminConfigContext.jsx';

function makeCurrencyFormatter(currency) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    maximumFractionDigits: 0
  });
}
const fmtShortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

function SkeletonRow() {
  return (
    <tr>
      <td className="px-4 py-2.5"><div className="h-4 w-24 animate-pulse rounded bg-slate-200" /></td>
      <td className="px-4 py-2.5"><div className="h-4 w-28 animate-pulse rounded bg-slate-200" /></td>
      <td className="px-4 py-2.5"><div className="h-4 w-40 animate-pulse rounded bg-slate-200" /></td>
      <td className="px-4 py-2.5"><div className="h-4 w-32 animate-pulse rounded bg-slate-200" /></td>
      <td className="px-4 py-2.5"><div className="h-4 w-20 animate-pulse rounded bg-slate-200" /></td>
      <td className="px-4 py-2.5"><div className="h-4 w-10 animate-pulse rounded bg-slate-200" /></td>
    </tr>
  );
}

export default function DashboardRecentLeads() {
  const { config } = useAdminConfig();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const fmt = makeCurrencyFormatter(config?.business?.currency);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .getLeads()
      .then((data) => {
        if (!cancelled) setLeads(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setLeads([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const recent = leads.slice(0, 5);

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-semibold text-slate-900">Recent Leads</h2>
        <p className="mt-0.5 text-sm text-slate-500">Latest estimator submissions</p>
      </div>

      <div className="flex-1">
        {loading ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <tbody className="divide-y divide-slate-100">
                <SkeletonRow />
                <SkeletonRow />
                <SkeletonRow />
              </tbody>
            </table>
          </div>
        ) : recent.length === 0 ? (
          <p className="px-5 py-8 text-sm text-slate-500">
            No leads yet. Customer submissions will appear here after someone completes the
            estimator.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Customer</th>
                  <th className="px-4 py-2.5">Phone</th>
                  <th className="px-4 py-2.5">Email</th>
                  <th className="px-4 py-2.5">Estimate Range</th>
                  <th className="px-4 py-2.5">Submitted</th>
                  <th className="px-4 py-2.5">Config Version</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.map((lead) => (
                  <tr key={lead._id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-4 py-2.5 font-medium text-slate-900">
                      {lead.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">{lead.phone}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">{lead.email}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-medium text-slate-900">
                      {fmt.format(lead.estimate_low)} – {fmt.format(lead.estimate_high)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">
                      {fmtShortDate.format(new Date(lead.captured_at))}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">
                      v{lead.config_version}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="border-t border-slate-200 px-5 py-3">
        <Link to="/admin/leads" className="text-sm font-semibold text-blue-600 hover:text-blue-700">
          View All Leads →
        </Link>
      </div>
    </div>
  );
}