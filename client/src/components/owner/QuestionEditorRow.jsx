export default function QuestionEditorRow({ question, index, onUpdate, onAddOption, onRemoveOption, onUpdateOption }) {
  const inputClass =
    'w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-300';
  const labelClass = 'block text-xs font-semibold text-slate-500';

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-800">Question {index + 1}</h3>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={question.active}
            onChange={(e) => onUpdate({ active: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300"
          />
          Active
        </label>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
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
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              + Add option
            </button>
          </div>
          <div className="mt-2 space-y-2">
            {(question.options || []).map((opt, j) => (
              <div key={j} className="flex flex-wrap items-center gap-2 rounded-md bg-slate-50 p-2">
                <input
                  className={`${inputClass} flex-1`}
                  value={opt.value}
                  placeholder="value"
                  onChange={(e) => onUpdateOption(j, { value: e.target.value })}
                />
                <input
                  className={`${inputClass} flex-1`}
                  value={opt.label}
                  placeholder="label"
                  onChange={(e) => onUpdateOption(j, { label: e.target.value })}
                />
                <input
                  type="number"
                  step="any"
                  className={`${inputClass} w-24`}
                  value={opt.rate_per_sqft ?? ''}
                  placeholder="rate/sqft"
                  onChange={(e) => onUpdateOption(j, { rate_per_sqft: e.target.value })}
                />
                <input
                  type="number"
                  step="any"
                  className={`${inputClass} w-24`}
                  value={opt.multiplier ?? ''}
                  placeholder="multiplier"
                  onChange={(e) => onUpdateOption(j, { multiplier: e.target.value })}
                />
                <input
                  type="number"
                  step="any"
                  className={`${inputClass} w-24`}
                  value={opt.tear_off_per_sqft ?? ''}
                  placeholder="tear-off"
                  onChange={(e) => onUpdateOption(j, { tear_off_per_sqft: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => onRemoveOption(j)}
                  className="text-sm font-medium text-red-600 hover:text-red-800"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}