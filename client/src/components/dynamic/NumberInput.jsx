export default function NumberInput({ question, value, onChange }) {
  return (
    <div>
      <label className="block text-lg font-semibold text-slate-800">
        {question.label}
        {question.required && <span className="text-slate-400"> *</span>}
      </label>
      <div className="mt-3 flex items-center gap-2">
        <input
          type="number"
          inputMode="numeric"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0"
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-lg text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-300"
        />
        {question.unit && (
          <span className="shrink-0 text-sm text-slate-500">{question.unit}</span>
        )}
      </div>
      {question.min != null && question.max != null && (
        <p className="mt-2 text-sm text-slate-500">
          Between {question.min} and {question.max} {question.unit || ''}
        </p>
      )}
    </div>
  );
}