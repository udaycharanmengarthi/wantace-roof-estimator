import { useEffect, useState } from 'react';
import { apiClient } from '../../services/api.js';
import { useAdminConfig } from '../../context/AdminConfigContext.jsx';

function makeCurrencyFormatter(currency) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    maximumFractionDigits: 0
  });
}

function StatCard({ title, value, sublabel, tone = 'default', small = false }) {
  const valueTone =
    tone === 'blue'
      ? 'text-blue-600'
      : tone === 'green'
        ? 'text-green-600'
        : 'text-slate-900';
  return (
    <div className="flex min-h-[120px] flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p
        className={`mt-2 font-bold ${valueTone} ${small ? 'text-xl leading-snug' : 'text-3xl'}`}
      >
        {value}
      </p>
      {sublabel && <p className="mt-1 text-xs text-slate-400">{sublabel}</p>}
    </div>
  );
}

export default function SummaryCards() {
  const { config } = useAdminConfig();
  const [leads, setLeads] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .getLeads()
      .then((data) => {
        if (!cancelled) setLeads(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setLeads(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const questions = config?.questions || [];
  const activeCount = questions.filter((q) => q.active).length;
  const inactiveCount = questions.length - activeCount;
  const currency = config?.business?.currency || 'USD';
  const fmt = makeCurrencyFormatter(currency);

  const cards = [
    {
      title: 'Total Questions',
      value: questions.length,
      sublabel: `Active: ${activeCount} · Inactive: ${inactiveCount}`,
      tone: 'default'
    },
    {
      title: 'Total Leads',
      value: leads ? leads.length : '—',
      sublabel: 'Submissions received through the estimator',
      tone: 'blue'
    },
    {
      title: 'Configuration Version',
      value: config?.config_version != null ? `v${config.config_version}` : '—',
      sublabel: 'Version currently active on the estimator',
      tone: 'green'
    }
  ];

  if (leads && leads.length > 0) {
    const mostRecent = leads.reduce((a, b) =>
      new Date(a.captured_at) > new Date(b.captured_at) ? a : b
    );
    cards.push({
      title: 'Recent Estimate',
      value: `${fmt.format(mostRecent.estimate_low)} – ${fmt.format(mostRecent.estimate_high)}`,
      sublabel: 'Most recent submission',
      tone: 'default',
      small: true
    });
  }

  const gridClass =
    cards.length === 4
      ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'
      : 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3';

  return (
    <div className={gridClass}>
      {cards.map((c) => (
        <StatCard key={c.title} {...c} />
      ))}
    </div>
  );
}