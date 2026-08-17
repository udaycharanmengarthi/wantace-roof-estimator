import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ConfigEditor from '../components/owner/ConfigEditor.jsx';
import LeadsTable from '../components/owner/LeadsTable.jsx';

export default function AdminDashboardPage() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
        Checking session…
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-slate-900 text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-lg font-bold">Northline Owner Panel</h1>
            <p className="text-xs text-slate-400">Config-driven estimator admin</p>
          </div>
          <button
            onClick={handleLogout}
            className="rounded border border-slate-500 px-3 py-1.5 text-sm hover:bg-slate-800"
          >
            Log out
          </button>
        </div>
      </header>
      <main className="relative isolate mx-auto max-w-5xl space-y-10 px-4 py-8">
        <section className="relative z-10">
          <h2 className="mb-3 text-lg font-semibold text-slate-800">Estimator configuration</h2>
          <ConfigEditor />
        </section>
        <section className="relative z-0">
          <h2 className="mb-3 text-lg font-semibold text-slate-800">Leads</h2>
          <LeadsTable />
        </section>
      </main>
    </div>
  );
}