import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '../../services/api.js';
import QuestionEditorRow from './QuestionEditorRow.jsx';

const num = (v) => (v === '' || v === undefined || v === null ? null : Number(v));

function validateQuestionsAndModifiers(questions, modifiers) {
  const errors = [];

  const wasteFactor = num(modifiers.waste_factor);
  if (wasteFactor !== null) {
    if (!Number.isFinite(wasteFactor)) errors.push('Waste factor must be a valid number.');
    else if (wasteFactor < 0 || wasteFactor > 1) errors.push('Waste factor must be a decimal between 0 and 1 (e.g. 0.10 for 10%).');
  }

  const permitFee = num(modifiers.permit_flat_fee);
  if (permitFee !== null && (!Number.isFinite(permitFee) || permitFee < 0)) {
    errors.push('Permit flat fee must be a non-negative number.');
  }

  const spread = num(modifiers.range_spread_pct);
  if (spread !== null) {
    if (!Number.isFinite(spread)) errors.push('Range spread must be a valid number.');
    else if (spread <= 0 || spread > 100) errors.push('Range spread must be between 1 and 100.');
  }

  questions.forEach((q, qi) => {
    const name = `Question ${qi + 1}`;
    if (!q.label || !q.label.trim()) errors.push(`${name}: Label cannot be empty.`);
    if (!q.key || !q.key.trim()) errors.push(`${name}: Key cannot be empty.`);

    const min = num(q.min);
    const max = num(q.max);
    if (min !== null && max !== null && min > max) {
      errors.push(`${name}: Min cannot exceed Max.`);
    }

    const order = num(q.order);
    if (order !== null && !Number.isFinite(order)) {
      errors.push(`${name}: Order must be a valid number.`);
    }

    if (q.type === 'select') {
      const seen = new Set();
      (q.options || []).forEach((o, oi) => {
        const optName = `${name} option ${oi + 1}`;
        if (!o.value || !o.value.trim()) errors.push(`${optName}: Value cannot be empty.`);
        if (!o.label || !o.label.trim()) errors.push(`${optName}: Label cannot be empty.`);
        if (o.value && o.value.trim() && seen.has(o.value.trim())) {
          errors.push(`${optName}: duplicate option value "${o.value}".`);
        }
        seen.add(o.value ? o.value.trim() : '');
        for (const [field, label] of [
          ['rate_per_sqft', 'Rate / sq ft'],
          ['multiplier', 'Multiplier'],
          ['tear_off_per_sqft', 'Tear-off']
        ]) {
          const v = num(o[field]);
          if (v !== null && (!Number.isFinite(v) || v < 0)) {
            errors.push(`${optName}: ${label} must be a non-negative number.`);
          }
        }
      });
    }
  });

  return errors;
}

export default function ConfigEditor() {
  const [config, setConfig] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [modifiers, setModifiers] = useState({});
  const [expanded, setExpanded] = useState(() => new Set());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState(null);
  const [saveError, setSaveError] = useState(null);

  const load = useCallback(async () => {
    const data = await apiClient.getAdminConfig();
    setConfig(data);
    setQuestions(data.questions.map((q) => ({ ...q, options: (q.options || []).map((o) => ({ ...o })) })));
    setModifiers({ ...data.modifiers });
    setDirty(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    load()
      .catch((err) => {
        if (!cancelled) setLoadError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [load]);

  const markDirty = () => setDirty(true);

  const toggleExpanded = (index) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const updateQuestion = (index, patch) => {
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, ...patch } : q)));
    markDirty();
  };

  const updateOption = (qIndex, oIndex, patch) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const options = (q.options || []).map((o, j) => (j === oIndex ? { ...o, ...patch } : o));
        return { ...q, options };
      })
    );
    markDirty();
  };

  const addOption = (qIndex) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex ? { ...q, options: [...(q.options || []), { value: '', label: '' }] } : q
      )
    );
    markDirty();
  };

  const removeOption = (qIndex, oIndex) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex ? { ...q, options: (q.options || []).filter((_, j) => j !== oIndex) } : q
      )
    );
    markDirty();
  };

  const updateModifier = (key, value) => {
    setModifiers((prev) => ({ ...prev, [key]: value }));
    markDirty();
  };

  const validationErrors = validateQuestionsAndModifiers(questions, modifiers);

  const handleSave = async () => {
    setMessage(null);
    setSaveError(null);

    if (validationErrors.length > 0) {
      return;
    }

    setSaving(true);
    try {
      const payload = {
        questions: questions.map((q) => ({
          key: q.key,
          label: q.label,
          type: q.type,
          unit: q.unit === '' ? null : q.unit,
          required: q.required,
          min: q.min === '' || q.min == null ? null : q.min,
          max: q.max === '' || q.max == null ? null : q.max,
          active: q.active,
          order: Number(q.order),
          options: (q.options || []).map((o) => ({
            value: o.value,
            label: o.label,
            rate_per_sqft: o.rate_per_sqft === '' ? null : o.rate_per_sqft,
            multiplier: o.multiplier === '' ? null : o.multiplier,
            tear_off_per_sqft: o.tear_off_per_sqft === '' ? null : o.tear_off_per_sqft
          }))
        })),
        modifiers: {
          waste_factor: modifiers.waste_factor === '' ? null : modifiers.waste_factor,
          permit_flat_fee: modifiers.permit_flat_fee === '' ? null : modifiers.permit_flat_fee,
          range_spread_pct: modifiers.range_spread_pct === '' ? null : modifiers.range_spread_pct
        }
      };
      const updated = await apiClient.updateAdminConfig(payload);
      await load();
      setMessage(`Configuration saved successfully. Config version updated to v${updated.config_version}.`);
    } catch (err) {
      setSaveError(err.message || "Couldn't save — try again");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-300';
  const labelClass = 'mb-1 block text-xs font-semibold text-slate-500';

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-slate-200 bg-white py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-slate-700" />
        <span className="ml-3 text-sm text-slate-500">Loading configuration…</span>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        <p className="font-semibold">Couldn't load the configuration.</p>
        <p className="mt-1">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="relative isolate z-10 space-y-4">
      <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
          <span className="font-semibold text-slate-800">{config.business?.name}</span>
          <span>{config.business?.region}</span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
            config v{config.config_version}
          </span>
        </div>
      </div>

      {questions.map((q, i) => (
        <div key={`${q.key}-${i}`} className="relative">
          <QuestionEditorRow
            question={q}
            index={i}
            expanded={expanded.has(i)}
            onToggle={() => toggleExpanded(i)}
            onUpdate={(patch) => updateQuestion(i, patch)}
            onAddOption={() => addOption(i)}
            onRemoveOption={(oIndex) => removeOption(i, oIndex)}
            onUpdateOption={(oIndex, patch) => updateOption(i, oIndex, patch)}
          />
        </div>
      ))}

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="font-semibold text-slate-800">Pricing modifiers</h3>
        <p className="mt-1 text-xs text-slate-500">
          Waste factor is a decimal — 0.10 means 10%. Range spread is a percentage — 12 means 12%.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block">
            <span className={labelClass}>Waste factor</span>
            <input
              type="number"
              step="any"
              className={inputClass}
              value={modifiers.waste_factor ?? ''}
              onChange={(e) => updateModifier('waste_factor', e.target.value)}
            />
          </label>
          <label className="block">
            <span className={labelClass}>Permit flat fee</span>
            <input
              type="number"
              step="any"
              className={inputClass}
              value={modifiers.permit_flat_fee ?? ''}
              onChange={(e) => updateModifier('permit_flat_fee', e.target.value)}
            />
          </label>
          <label className="block">
            <span className={labelClass}>Range spread %</span>
            <input
              type="number"
              step="any"
              className={inputClass}
              value={modifiers.range_spread_pct ?? ''}
              onChange={(e) => updateModifier('range_spread_pct', e.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded-lg bg-slate-800 px-6 py-3 font-semibold text-white hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? 'Saving…' : dirty ? 'Save changes' : 'Save configuration'}
        </button>
        {message && <p className="text-sm font-medium text-green-700">{message}</p>}
        {saveError && (
          <p className="rounded-md bg-red-50 px-3 py-1.5 text-sm text-red-700">{saveError}</p>
        )}
      </div>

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