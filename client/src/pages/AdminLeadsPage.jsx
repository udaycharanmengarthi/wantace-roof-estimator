import { useState } from 'react';
import LeadsTable from '../components/owner/LeadsTable.jsx';
import LeadDetails from '../components/owner/LeadDetails.jsx';

export default function AdminLeadsPage() {
  const [selected, setSelected] = useState(null);

  if (selected) {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-bold text-slate-900">All Leads</h1>
          <p className="mt-1 text-slate-500">Lead detail</p>
        </header>
        <LeadDetails lead={selected} onBack={() => setSelected(null)} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">All Leads</h1>
        <p className="mt-1 text-slate-500">
          Customers who requested an estimate through the estimator.
        </p>
      </header>
      <LeadsTable onSelect={setSelected} selectedId={null} />
    </div>
  );
}