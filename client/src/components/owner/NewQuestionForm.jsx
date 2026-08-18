import { useState } from 'react';

const NUMBER_OPTION_FIELDS = [
  { key: 'rate_per_sqft', label: 'Material price per sq ft' },
  { key: 'multiplier', label: 'Difficulty multiplier' },
  { key: 'tear_off_per_sqft', label: 'Tear-off cost per sq ft' }
];

function emptyOption() {
  return { value: '', label: '', rate_per_sqft: '', multiplier: '', tear_off_per_sqft: '' };
}

const inputClass =
  'w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500';
const labelClass = 'mb-1 block text-xs font-semibold text-slate-600';

export default function NewQuestionForm({ defaultOrder, onCancel, onSubmit }) {
  const [label, setLabel] = useState('');
  const [type, setType] = useState('number');
  const [order, setOrder] = useState(String(defaultOrder));
  const [required, setRequired] = useState(true);
  const [active, setActive] = useState(true);
  const [unit, setUnit] = useState('');
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');
  const [options, setOptions] = useState([emptyOption()]);
  const [errors, setErrors] = useState({});

  const updateOption = (i, patch) => {
    setOptions((prev) => prev.map((o, j) => (i === j ? { ...o, ...patch } : o)));
  };

  const addOption = () => setOptions((prev) => [...prev, emptyOption()]);
  const removeOption = (i) => setOptions((prev) => prev.filter((_, j) => j !== i));

  const validate = () => {
    const next = {};
    if (!label.trim()) next.label = 'Label is required';
    const orderNum = Number(order);
    if (order === '' || !Number.isFinite(orderNum) || orderNum < 1) {
      next.order = 'Order must be a positive number';
    }
    if (type === 'select') {
      const filtered = options.filter((o) => o.value.trim() || o.label.trim());
      if (filtered.length === 0) {
        next.options = 'Add at least one choice';
      } else {
        const seen = new Set();
        for (const o of filtered) {
          if (!o.value.trim()) {
            next.options = 'Every choice needs an internal code and display name';
            break;
          }
          if (!o.label.trim()) {
            next.options = 'Every choice needs an internal code and display name';
            break;
          }
          if (seen.has(o.value.trim())) {
            next.options = `Duplicate choice code "${o.value.trim()}"`;
            break;
          }
          seen.add(o.value.trim());
        }
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const question = {
      key: `q${Date.now().toString(36)}`,
      label: label.trim(),
      type,
      required,
      active,
      order: Number(order),
      unit: type === 'number' ? unit.trim() || null : undefined,
      min: type === 'number' ? (min === '' ? null : Number(min)) : undefined,
      max: type === 'number' ? (max === '' ? null : Number(max)) : undefined,
      options:
        type === 'select'
          ? options
              .filter((o) => o.value.trim() || o.label.trim())
              .map((o) => ({
                value: o.value.trim(),
                label: o.label.trim(),
                rate_per_sqft: o.rate_per_sqft === '' ? undefined : o.rate_per_sqft,
                multiplier: o.multiplier === '' ? undefined : o.multiplier,
                tear_off_per_sqft: o.tear_off_per_sqft === '' ? undefined : o.tear_off_per_sqft
              }))
          : undefined
    };

    onSubmit(question);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/40 p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold text-slate-900">New Question</h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Save Question
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className={labelClass}>Question label</span>
          <input
            className={inputClass}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="What material would you like?"
          />
          {errors.label && <span className="mt-1 block text-xs text-red-600">{errors.label}</span>}
        </label>

        <label className="block">
          <span className={labelClass}>Question type</span>
          <select className={inputClass} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="number">Number</option>
            <option value="select">Select</option>
          </select>
        </label>

        <label className="block">
          <span className={labelClass}>Order</span>
          <input
            type="number"
            className={inputClass}
            value={order}
            onChange={(e) => setOrder(e.target.value)}
          />
          {errors.order && <span className="mt-1 block text-xs text-red-600">{errors.order}</span>}
        </label>

        <label className="block">
          <span className={labelClass}>Required</span>
          <div className="flex h-9 items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={required}
              onChange={(e) => setRequired(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Must be answered</span>
          </div>
        </label>

        <label className="block">
          <span className={labelClass}>Active</span>
          <div className="flex h-9 items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Active on estimator</span>
          </div>
        </label>

        {type === 'number' && (
          <>
            <label className="block">
              <span className={labelClass}>Unit</span>
              <input
                className={inputClass}
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="sq ft"
              />
            </label>
            <label className="block">
              <span className={labelClass}>Minimum</span>
              <input
                type="number"
                className={inputClass}
                value={min}
                onChange={(e) => setMin(e.target.value)}
              />
            </label>
            <label className="block">
              <span className={labelClass}>Maximum</span>
              <input
                type="number"
                className={inputClass}
                value={max}
                onChange={(e) => setMax(e.target.value)}
              />
            </label>
          </>
        )}
      </div>

      {type === 'select' && (
        <div className="mt-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-700">Choices</h4>
            <button
              type="button"
              onClick={addOption}
              className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:border-blue-500 hover:text-blue-600"
            >
              + Add choice
            </button>
          </div>
          {errors.options && <p className="mt-1 text-xs text-red-600">{errors.options}</p>}
          <div className="mt-2 space-y-2">
            {options.map((opt, i) => (
              <div key={i} className="rounded-lg bg-white p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Choice {i + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeOption(i)}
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
                      onChange={(e) => updateOption(i, { value: e.target.value })}
                    />
                  </label>
                  <label className="block">
                    <span className={labelClass}>Display name</span>
                    <input
                      className={inputClass}
                      value={opt.label}
                      onChange={(e) => updateOption(i, { label: e.target.value })}
                    />
                  </label>
                  {NUMBER_OPTION_FIELDS.map((f) => (
                    <label key={f.key} className="block">
                      <span className={labelClass}>{f.label}</span>
                      <input
                        type="number"
                        step="any"
                        className={inputClass}
                        value={opt[f.key]}
                        onChange={(e) => updateOption(i, { [f.key]: e.target.value })}
                      />
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </form>
  );
}