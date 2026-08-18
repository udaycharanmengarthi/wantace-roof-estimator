import { useState } from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { AdminConfigProvider } from '../context/AdminConfigContext.jsx';
import Sidebar from '../components/owner/Sidebar.jsx';

export default function AdminLayoutPage() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (isAuthenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-700" />
        <span className="ml-3 text-sm">Checking session…</span>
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
    <AdminConfigProvider>
      <div className="min-h-screen bg-slate-50">
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex min-h-screen flex-col lg:pl-64">
          <header className="sticky top-0 z-20 bg-[#0F172A]">
            <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-8 lg:px-10">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
                  aria-label="Open navigation"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" strokeLinecap="round" aria-hidden="true">
                    <path d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
                <div className="min-w-0">
                  <h1 className="truncate text-sm font-bold text-white sm:text-base">
                    Northline Owner Panel
                  </h1>
                  <p className="truncate text-xs text-slate-400">Config-driven estimator admin</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="shrink-0 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/20"
              >
                Log out
              </button>
            </div>
          </header>

          <main className="w-full flex-1 px-5 py-7 sm:px-8 sm:py-8 lg:px-10">
            <Outlet />
          </main>
        </div>
      </div>
    </AdminConfigProvider>
  );
}