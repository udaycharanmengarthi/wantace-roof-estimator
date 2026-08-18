export function TypeBadge({ type }) {
  const isNumber = type === 'number';
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
        isNumber ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'
      }`}
    >
      {isNumber ? 'Number' : 'Select'}
    </span>
  );
}

export function StatusBadge({ active }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
        active ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-500'
      }`}
    >
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}