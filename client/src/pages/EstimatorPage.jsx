import EstimatorWizard from '../components/estimator/EstimatorWizard.jsx';

export default function EstimatorPage() {
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-slate-900 text-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-5">
          <div>
            <h1 className="text-xl font-bold">Northline Roofing &amp; Exteriors</h1>
            <p className="text-sm text-slate-300">Free roof replacement estimate</p>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-xl bg-white p-6 shadow-sm sm:p-8">
          <EstimatorWizard />
        </div>
      </main>
    </div>
  );
}