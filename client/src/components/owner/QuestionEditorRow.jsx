const NUMBER_FIELDS = [
  { key: 'rate_per_sqft', label: 'Rate / sq ft' },
  { key: 'multiplier', label: 'Multiplier' },
  { key: 'tear_off_per_sqft', label: 'Tear-off / sq ft' }
];

function hasValue(v) {
  return v !== null && v !== undefined && v !== '';
}

function relevantFields(options) {
  const present = NUMBER_FIELDS.filter((f) => (options || []).some((o) => hasValue(o[f.key])));
  return present.length > 0 ? present : NUMBER_FIELDS;
}

export default function QuestionEditorRow({
  question,
  index,
  expanded,
  onToggle,
  onUpdate,
  onAddOption,
  onRemoveOption,
  onUpdateOption
}) {
  const inputClass =
    'w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-300';
  const labelClass = 'mb-1 block text-xs font-semibold text-slate-500';
  const fields = relevantFields(question.options);

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 bg-slate-50/50 px-4 py-3">
        <button
          type="button"
          onClick={onToggle}
          className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left"
        >
          <span className="min-w-0">
            <span className="block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Question {index + 1} · {question.type}
            </span>
            <span className="block truncate font-semibold text-slate-800">{question.label}</span>
          </span>
          <span className="shrink-0 text-lg leading-none text-slate-400">{expanded ? '−' : '+'}</span>
        </button>
        <label className="flex shrink-0 items-center gap-1.5 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={question.active}
            onChange={(e) => onUpdate({ active: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300"
          />
          Active
        </label>
      </div>

      {expanded && (
        <div className="border-t border-slate-200 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className={labelClass}>Key</span>
              <input
                className={inputClass}
                value={question.key}
                onChange={(e) => onUpdate({ key: e.target.value })}
              />
            </label>
            <label className="block">
              <span className={labelClass}>Label</span>
              <input
                className={inputClass}
                value={question.label}
                onChange={(e) => onUpdate({ label: e.target.value })}
              />
            </label>
            <label className="block">
              <span className={labelClass}>Type</span>
              <select
                className={inputClass}
                value={question.type}
                onChange={(e) => onUpdate({ type: e.target.value })}
              >
                <option value="number">Number</option>
                <option value="select">Select</option>
              </select>
            </label>
            <label className="block">
              <span className={labelClass}>Order</span>
              <input
                type="number"
                className={inputClass}
                value={question.order}
                onChange={(e) => onUpdate({ order: e.target.value })}
              />
            </label>
            {question.type === 'number' && (
              <>
                <label className="block">
                  <span className={labelClass}>Unit</span>
                  <input
                    className={inputClass}
                    value={question.unit ?? ''}
                    onChange={(e) => onUpdate({ unit: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className={labelClass}>Min</span>
                  <input
                    type="number"
                    className={inputClass}
                    value={question.min ?? ''}
                    onChange={(e) => onUpdate({ min: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className={labelClass}>Max</span>
                  <input
                    type="number"
                    className={inputClass}
                    value={question.max ?? ''}
                    onChange={(e) => onUpdate({ max: e.target.value })}
                  />
                </label>
              </>
            )}
          </div>

          {question.type === 'select' && (
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-700">Options</h4>
                <button
                  type="button"
                  onClick={onAddOption}
                  className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:border-slate-500 hover:text-slate-900"
                >
                  + Add option
                </button>
              </div>
              <div className="mt-2 space-y-2">
                {(question.options || []).map((opt, j) => (
                  <div key={j} className="rounded-md bg-slate-50 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Option {j + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveOption(j)}
                        className="text-xs font-semibold text-red-600 hover:text-red-800"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      <label className="block">
                        <span className={labelClass}>Value</span>
                        <input
                          className={inputClass}
                          value={opt.value}
                          onChange={(e) => onUpdateOption(j, { value: e.target.value })}
                        />
                      </label>
                      <label className="block">
                        <span className={labelClass}>Label</span>
                        <input
                          className={inputClass}
                          value={opt.label}
                          onChange={(e) => onUpdateOption(j, { label: e.target.value })}
                        />
                      </label>
                      {fields.map((f) => (
                        <label key={f.key} className="block">
                          <span className={labelClass}>{f.label}</span>
                          <input
                            type="number"
                            step="any"
                            className={inputClass}
                            value={opt[f.key] ?? ''}
                            onChange={(e) => onUpdateOption(j, { [f.key]: e.target.value })}
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}