import { Link } from 'react-router-dom';
import { useAdminConfig } from '../../context/AdminConfigContext.jsx';
import { StatusBadge, TypeBadge } from './QuestionBadges.jsx';

function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="h-4 w-5 animate-pulse rounded bg-slate-200" />
      <div className="h-4 min-w-0 flex-1 animate-pulse rounded bg-slate-200" />
      <div className="h-5 w-16 animate-pulse rounded-md bg-slate-200" />
      <div className="h-5 w-14 animate-pulse rounded-md bg-slate-200" />
    </div>
  );
}

export default function DashboardQuestionsCard() {
  const { questions, loading, loadError } = useAdminConfig();

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-semibold text-slate-900">Estimator Questions</h2>
        <p className="mt-0.5 text-sm text-slate-500">Manage and configure estimator questions</p>
      </div>

      <div className="flex-1">
        {loading ? (
          <div className="divide-y divide-slate-100">
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
          </div>
        ) : loadError ? (
          <p className="px-5 py-6 text-sm text-red-600">{loadError}</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {questions.map((q, i) => (
              <li key={q.key} className="flex items-center gap-3 px-4 py-3">
                <span className="w-5 shrink-0 text-xs font-bold tabular-nums text-slate-400">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">
                  {q.label}
                </span>
                <TypeBadge type={q.type} />
                <StatusBadge active={q.active} />
                <svg
                  className="h-4 w-4 shrink-0 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-slate-200 px-5 py-3">
        <Link
          to="/admin/questions"
          className="text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          Manage Questions →
        </Link>
      </div>
    </div>
  );
}