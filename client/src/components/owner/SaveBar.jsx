import { useAdminConfig } from '../../context/AdminConfigContext.jsx';

export default function SaveBar() {
  const { dirty, saving, saveMessage, saveError, validationErrors, save } = useAdminConfig();

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
        {dirty && !saving && (
          <span className="rounded-md bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-600">
            Unsaved changes
          </span>
        )}
      </div>

      {saveMessage && (
        <p className="rounded-md bg-green-50 px-3 py-2 text-sm font-medium text-green-700">
          {saveMessage}
        </p>
      )}
      {saveError && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
          {saveError}
        </p>
      )}

      {validationErrors.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-800">Fix these before saving:</p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-red-700">
            {validationErrors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}