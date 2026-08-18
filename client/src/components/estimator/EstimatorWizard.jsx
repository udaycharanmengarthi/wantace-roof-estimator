import { useEffect, useMemo, useState } from 'react';
import { z } from 'zod';
import { apiClient } from '../../services/api.js';
import NumberInput from '../dynamic/NumberInput.jsx';
import SelectInput from '../dynamic/SelectInput.jsx';
import ContactStep from './ContactStep.jsx';
import ResultStep from './ResultStep.jsx';

export default function EstimatorWizard() {
  const [config, setConfig] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .getConfig()
      .then((data) => {
        if (!cancelled) setConfig(data);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const questions = useMemo(() => config?.questions || [], [config]);

  const questionSchemas = useMemo(() => {
    const map = {};
    for (const q of questions) {
      if (q.type !== 'number') continue;
      let schema = z.coerce.number();
      if (q.min != null) schema = schema.min(q.min);
      if (q.max != null) schema = schema.max(q.max);
      map[q.key] = schema;
    }
    return map;
  }, [questions]);

  const isQuestionValid = (q) => {
    const value = answers[q.key];
    const isEmpty = value === undefined || value === null || value === '';
    if (isEmpty) return !q.required;
    if (q.type === 'number') {
      const schema = questionSchemas[q.key];
      return schema.safeParse(Number(value)).success;
    }
    return true;
  };

  const handleChange = (key) => (value) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const handleContactSubmit = async (contactData) => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const normalizedAnswers = {};
      for (const q of questions) {
        const v = answers[q.key];
        normalizedAnswers[q.key] = q.type === 'number' ? Number(v) : v;
      }
      const data = await apiClient.createEstimate({
        ...contactData,
        answers: normalizedAnswers
      });
      setResult(data);
      setStepIndex(questions.length + 1);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestart = () => {
    setAnswers({});
    setResult(null);
    setSubmitError(null);
    setStepIndex(0);
  };

  if (loadError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-700">
        <p className="font-semibold">We could not load the estimator.</p>
        <p className="mt-1 text-sm">{loadError}</p>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="py-10 text-center text-slate-500">
        <p className="text-lg">Loading estimator…</p>
      </div>
    );
  }

  const isContactStep = stepIndex === questions.length;
  const isResultStep = stepIndex > questions.length;

  if (isResultStep) {
    return (
      <ResultStep
        result={result}
        currency={config.business?.currency}
        onRestart={handleRestart}
      />
    );
  }

  if (isContactStep) {
    return (
      <ContactStep
        onSubmit={handleContactSubmit}
        submitting={submitting}
        submitError={submitError}
      />
    );
  }

  const question = questions[stepIndex];
  const valid = isQuestionValid(question);
  const questionError = question.type === 'number' ? questionSchemas[question.key] : null;
  const errorMessage =
    !valid &&
    answers[question.key] !== undefined &&
    answers[question.key] !== '' &&
    questionError
      ? question.min != null && question.max != null
        ? `Enter a value between ${question.min} and ${question.max}`
        : 'Enter a valid number'
      : null;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-3 text-sm font-medium text-slate-500">
          Step {stepIndex + 1} of {questions.length + 1}
        </div>
        {question.type === 'number' ? (
          <NumberInput question={question} value={answers[question.key]} onChange={handleChange(question.key)} />
        ) : (
          <SelectInput question={question} value={answers[question.key]} onChange={handleChange(question.key)} />
        )}
        {errorMessage && <p className="mt-2 text-sm text-red-600">{errorMessage}</p>}
      </div>

      <div className="mt-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStepIndex((i) => i - 1)}
          className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-800 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
          disabled={stepIndex === 0}
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => setStepIndex((i) => i + 1)}
          disabled={!valid}
          className="rounded-lg bg-slate-800 px-6 py-3 font-semibold text-white hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}