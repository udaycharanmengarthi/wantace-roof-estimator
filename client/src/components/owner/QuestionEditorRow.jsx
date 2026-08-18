import { StatusBadge, TypeBadge } from './QuestionBadges.jsx';

const TYPE_LOCKED_KEYS = ['roof_area', 'material', 'pitch', 'layers', 'stories'];

const NUMBER_FIELDS = [
  { key: 'rate_per_sqft', label: 'Material price per sq ft', hint: '$ per sq ft' },
  { key: 'multiplier', label: 'Difficulty multiplier', hint: 'Multiplies material + tear-off cost' },
  { key: 'tear_off_per_sqft', label: 'Tear-off cost per sq ft', hint: '$ per sq ft' }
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
    'w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500';
  const readonlyClass =
    'w-full rounded-md border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-500';
  const labelClass = 'mb-1 block text-xs font-semibold text-slate-600';
  const helperClass = 'mt-1 block text-xs text-slate-400';
  const fields = relevantFields(question.options);
  const typeLocked = TYPE_LOCKED_KEYS.includes(question.key);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/60 px-4 py-3">
        <button
          type="button"
          onClick={onToggle}
          className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left"
        >
          <span className="min-w-0">
            <span className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                Question {index + 1}
              </span>
              <TypeBadge type={question.type} />
            </span>
            <span className="mt-0.5 block truncate font-semibold text-slate-800">
              {question.label}
            </span>
          </span>
          <StatusBadge active={question.active} />
          <span className="shrink-0 text-lg leading-none text-slate-400">
            {expanded ? '−' : '+'}
          </span>
        </button>
      </div>

      {expanded && (
        <div className="p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className={labelClass}>Question text</span>
              <input
                className={inputClass}
                value={question.label}
                onChange={(e) => onUpdate({ label: e.target.value })}
              />
              <span className={helperClass}>Shown to customers on the estimator.</span>
            </label>

            <label className="block">
              <span className={labelClass}>Internal ID</span>
              <input className={readonlyClass} value={question.key} disabled readOnly />
              <span className={helperClass}>Used by the calculator — leave as is.</span>
            </label>

            <label className="block">
              <span className={labelClass}>Input type</span>
              <select
                className={typeLocked ? readonlyClass : inputClass}
                value={question.type}
                disabled={typeLocked}
                onChange={(e) => onUpdate({ type: e.target.value })}
              >
                <option value="number">Number</option>
                <option value="select">Choice list</option>
              </select>
              {typeLocked && (
                <span className={helperClass}>Drives the pricing calculation — type cannot be changed.</span>
              )}
            </label>

            <label className="block">
              <span className={labelClass}>Order</span>
              <input
                type="number"
                className={inputClass}
                value={question.order}
                onChange={(e) => onUpdate({ order: e.target.value })}
              />
              <span className={helperClass}>Position in the estimator.</span>
            </label>

            <label className="block">
              <span className={labelClass}>Status</span>
              <div className="flex h-9 items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={question.active}
                  onChange={(e) => onUpdate({ active: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Active on estimator</span>
              </div>
            </label>

            <label className="block">
              <span className={labelClass}>Required</span>
              <div className="flex h-9 items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={question.required}
                  onChange={(e) => onUpdate({ required: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Must be answered</span>
              </div>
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
                  <span className={helperClass}>e.g. sq ft</span>
                </label>
                <label className="block">
                  <span className={labelClass}>Minimum</span>
                  <input
                    type="number"
                    className={inputClass}
                    value={question.min ?? ''}
                    onChange={(e) => onUpdate({ min: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className={labelClass}>Maximum</span>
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
                <h4 className="text-sm font-semibold text-slate-700">Choices</h4>
                <button
                  type="button"
                  onClick={onAddOption}
                  className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:border-blue-500 hover:text-blue-600"
                >
                  + Add choice
                </button>
              </div>
              <div className="mt-2 space-y-2">
                {(question.options || []).map((opt, j) => (
                  <div key={j} className="rounded-lg bg-slate-50 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Choice {j + 1}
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
                        <span className={labelClass}>Internal code</span>
                        <input
                          className={inputClass}
                          value={opt.value}
                          onChange={(e) => onUpdateOption(j, { value: e.target.value })}
                        />
                        <span className={helperClass}>Short code — must be unique.</span>
                      </label>
                      <label className="block">
                        <span className={labelClass}>Display name</span>
                        <input
                          className={inputClass}
                          value={opt.label}
                          onChange={(e) => onUpdateOption(j, { label: e.target.value })}
                        />
                        <span className={helperClass}>Shown to customers.</span>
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
                          <span className={helperClass}>{f.hint}</span>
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