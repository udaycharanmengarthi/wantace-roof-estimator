export default function SelectInput({ question, value, onChange }) {
  return (
    <div>
      <label className="block text-lg font-semibold text-slate-800">
        {question.label}
        {question.required && <span className="text-slate-400"> *</span>}
      </label>
      <div className="mt-3 space-y-2">
        {(question.options || []).map((opt) => {
          const selected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={
                selected
                  ? 'flex w-full items-center justify-between rounded-lg border-2 border-slate-800 bg-slate-800 px-4 py-3 text-left text-slate-50'
                  : 'flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-4 py-3 text-left text-slate-800 hover:border-slate-500'
              }
            >
              <span className="font-medium">{opt.label}</span>
              <span aria-hidden="true">
                {selected ? '●' : '○'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}