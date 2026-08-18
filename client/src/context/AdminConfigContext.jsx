import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiClient } from '../services/api.js';

const num = (v) => (v === '' || v === undefined || v === null ? null : Number(v));

export function validateQuestionsAndModifiers(questions, modifiers) {
  const errors = [];

  const wasteFactor = num(modifiers.waste_factor);
  if (wasteFactor !== null) {
    if (!Number.isFinite(wasteFactor)) errors.push('Waste factor must be a valid number.');
    else if (wasteFactor < 0 || wasteFactor > 1) {
      errors.push('Waste factor must be a decimal between 0 and 1 (e.g. 0.10 for 10%).');
    }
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

    const order = num(q.order);
    if (order !== null && (!Number.isFinite(order) || order < 1)) {
      errors.push(`${name}: Order must be a positive number.`);
    }

    const min = num(q.min);
    const max = num(q.max);
    if (min !== null && max !== null && min > max) {
      errors.push(`${name}: Minimum cannot exceed Maximum.`);
    }

    if (q.type === 'select') {
      const options = q.options || [];
      if (options.length === 0) {
        errors.push(`${name}: Select questions must have at least one choice.`);
      }
      const seen = new Set();
      options.forEach((o, oi) => {
        const optName = `${name} option ${oi + 1}`;
        if (!o.value || !o.value.trim()) errors.push(`${optName}: Value cannot be empty.`);
        if (!o.label || !o.label.trim()) errors.push(`${optName}: Label cannot be empty.`);
        if (o.value && seen.has(o.value)) {
          errors.push(`${optName}: duplicate value "${o.value}".`);
        }
        if (o.value) seen.add(o.value);
        for (const [field, label] of [
          ['rate_per_sqft', 'Material price per sq ft'],
          ['multiplier', 'Difficulty multiplier'],
          ['tear_off_per_sqft', 'Tear-off cost per sq ft']
        ]) {
          const v = num(o[field]);
          if (v !== null && (!Number.isFinite(v) || v < 0)) {
            errors.push(`${optName}: ${label} must be a non-negative number.`);
          }
        }
        if (q.key === 'material') {
          const rate = num(o.rate_per_sqft);
          if (rate === null || !Number.isFinite(rate) || rate < 0) {
            errors.push(`${optName}: Material price per sq ft is required for pricing.`);
          }
        }
      });
    }
  });

  return errors;
}

const AdminConfigContext = createContext(null);

export function AdminConfigProvider({ children }) {
  const [config, setConfig] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [modifiers, setModifiers] = useState({});
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [saveError, setSaveError] = useState(null);

  const load = useCallback(async () => {
    const data = await apiClient.getAdminConfig();
    setConfig(data);
    setQuestions(
      data.questions
        .slice()
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((q) => ({ ...q, options: (q.options || []).map((o) => ({ ...o })) }))
    );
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

  const updateQuestion = useCallback((index, patch) => {
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, ...patch } : q)));
    markDirty();
  }, []);

  const updateOption = useCallback((qIndex, oIndex, patch) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const options = (q.options || []).map((o, j) => (j === oIndex ? { ...o, ...patch } : o));
        return { ...q, options };
      })
    );
    markDirty();
  }, []);

  const addOption = useCallback((qIndex) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex ? { ...q, options: [...(q.options || []), { value: '', label: '' }] } : q
      )
    );
    markDirty();
  }, []);

  const removeOption = useCallback((qIndex, oIndex) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex ? { ...q, options: (q.options || []).filter((_, j) => j !== oIndex) } : q
      )
    );
    markDirty();
  }, []);

  const updateModifier = useCallback((key, value) => {
    setModifiers((prev) => ({ ...prev, [key]: value }));
    markDirty();
  }, []);

  const validationErrors = useMemo(
    () => validateQuestionsAndModifiers(questions, modifiers),
    [questions, modifiers]
  );

  const persistConfig = useCallback(
    async (questionsToSave, modifiersToSave) => {
      setSaveMessage(null);
      setSaveError(null);

      if (validateQuestionsAndModifiers(questionsToSave, modifiersToSave).length > 0) {
        return;
      }

      setSaving(true);
      try {
        const payload = {
          questions: questionsToSave.map((q) => ({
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
            waste_factor: modifiersToSave.waste_factor === '' ? null : modifiersToSave.waste_factor,
            permit_flat_fee: modifiersToSave.permit_flat_fee === '' ? null : modifiersToSave.permit_flat_fee,
            range_spread_pct: modifiersToSave.range_spread_pct === '' ? null : modifiersToSave.range_spread_pct
          }
        };
        const updated = await apiClient.updateAdminConfig(payload);
        await load();
        setSaveMessage(`Configuration saved successfully. Version updated to v${updated.config_version}.`);
      } catch (err) {
        setSaveError(err.message || "Couldn't save — try again");
      } finally {
        setSaving(false);
      }
    },
    [load]
  );

  const save = useCallback(
    () => persistConfig(questions, modifiers),
    [persistConfig, questions, modifiers]
  );

  const addQuestionAndSave = useCallback(
    (question) => {
      const newQuestion = {
        ...question,
        options: (question.options || []).map((o) => ({ ...o }))
      };
      const next = [...questions, newQuestion];
      setQuestions(next);
      markDirty();
      persistConfig(next, modifiers);
    },
    [questions, modifiers, persistConfig, markDirty]
  );

  const value = {
    config,
    questions,
    modifiers,
    dirty,
    loading,
    loadError,
    saving,
    saveMessage,
    saveError,
    validationErrors,
    updateQuestion,
    updateOption,
    addOption,
    removeOption,
    addQuestionAndSave,
    updateModifier,
    save,
    reload: load
  };

  return <AdminConfigContext.Provider value={value}>{children}</AdminConfigContext.Provider>;
}

export function useAdminConfig() {
  const ctx = useContext(AdminConfigContext);
  if (!ctx) {
    throw new Error('useAdminConfig must be used within an AdminConfigProvider');
  }
  return ctx;
}