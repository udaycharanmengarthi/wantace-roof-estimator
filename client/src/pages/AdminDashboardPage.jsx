import SummaryCards from '../components/owner/SummaryCards.jsx';
import DashboardQuestionsCard from '../components/owner/DashboardQuestionsCard.jsx';
import DashboardRecentLeads from '../components/owner/DashboardRecentLeads.jsx';
import PricingModifiersCard from '../components/owner/PricingModifiersCard.jsx';

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-slate-500">Overview of your estimator and leads</p>
      </header>

      <SummaryCards />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DashboardQuestionsCard />
        <DashboardRecentLeads />
      </div>

      <PricingModifiersCard />
    </div>
  );
}