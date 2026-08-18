import { useState } from 'react';
import { useAdminConfig } from '../context/AdminConfigContext.jsx';
import QuestionEditorRow from '../components/owner/QuestionEditorRow.jsx';
import NewQuestionForm from '../components/owner/NewQuestionForm.jsx';
import SaveBar from '../components/owner/SaveBar.jsx';

export default function AdminQuestionsPage() {
  const {
    questions,
    loading,
    loadError,
    updateQuestion,
    updateOption,
    addOption,
    removeOption,
    addQuestionAndSave
  } = useAdminConfig();
  const [expanded, setExpanded] = useState(() => new Set());
  const [creating, setCreating] = useState(false);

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

  const handleSaveQuestion = (question) => {
    addQuestionAndSave(question);
    setCreating(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <header>
          <h1 className="text-2xl font-bold text-slate-900">Questions</h1>
          <p className="mt-1 text-slate-500">
            Edit the questions your customers answer on the estimator.
          </p>
        </header>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
        >
          + Add New Question
        </button>
      </div>

      {creating && (
        <NewQuestionForm
          defaultOrder={questions.length + 1}
          onCancel={() => setCreating(false)}
          onSubmit={handleSaveQuestion}
        />
      )}

      {loading ? (
        <div className="space-y-4">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
              <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">Couldn't load the configuration.</p>
          <p className="mt-1">{loadError}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q, i) => (
            <QuestionEditorRow
              key={`${q.key}-${i}`}
              question={q}
              index={i}
              expanded={expanded.has(i)}
              onToggle={() => toggleExpanded(i)}
              onUpdate={(patch) => updateQuestion(i, patch)}
              onAddOption={() => addOption(i)}
              onRemoveOption={(oIndex) => removeOption(i, oIndex)}
              onUpdateOption={(oIndex, patch) => updateOption(i, oIndex, patch)}
            />
          ))}
        </div>
      )}

      <SaveBar />
    </div>
  );
}