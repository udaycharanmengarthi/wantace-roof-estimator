export default function ResultStep({ result, currency, onRestart }) {
  const fmt = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    maximumFractionDigits: 0
  });

  return (
    <div className="text-center">
      <h2 className="text-2xl font-bold text-slate-900">Your estimate</h2>
      <p className="mt-2 text-slate-600">
        Based on the details you provided, expect to pay between:
      </p>
      <div className="mt-6 rounded-xl border-2 border-slate-800 bg-slate-50 px-6 py-6">
        <span className="text-3xl font-bold text-slate-900">
          {fmt.format(result.estimate_low)}
        </span>
        <span className="mx-3 text-3xl font-bold text-slate-400">–</span>
        <span className="text-3xl font-bold text-slate-900">
          {fmt.format(result.estimate_high)}
        </span>
      </div>
      <p className="mt-4 text-sm text-slate-500">
        This is a rough range. A Northline rep will confirm the final numbers before any work begins.
      </p>
      <button
        type="button"
        onClick={onRestart}
        className="mt-8 rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-800 hover:border-slate-500"
      >
        Start over
      </button>
    </div>
  );
}