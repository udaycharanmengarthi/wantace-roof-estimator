import { useState } from 'react';
import { z } from 'zod';

const contactSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  phone: z.string().trim().min(1, 'Phone number is required'),
  email: z.string().trim().email('Enter a valid email address')
});

export default function ContactStep({ onSubmit, submitting, submitError }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const [errors, setErrors] = useState({});

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors = {};
      for (const issue of parsed.error.issues) {
        nextErrors[issue.path[0]] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    onSubmit(parsed.data);
  };

  const inputClass = (field) =>
    `w-full rounded-lg border px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 ${
      errors[field]
        ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
        : 'border-slate-300 focus:border-slate-500 focus:ring-slate-300'
    }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700" htmlFor="name">
          Your name
        </label>
        <input
          id="name"
          type="text"
          value={form.name}
          onChange={handleChange('name')}
          placeholder="Jane Doe"
          className={inputClass('name')}
        />
        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700" htmlFor="phone">
          Phone number
        </label>
        <input
          id="phone"
          type="tel"
          value={form.phone}
          onChange={handleChange('phone')}
          placeholder="+1-614-555-0100"
          className={inputClass('phone')}
        />
        {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700" htmlFor="email">
          Email address
        </label>
        <input
          id="email"
          type="email"
          value={form.email}
          onChange={handleChange('email')}
          placeholder="jane@example.com"
          className={inputClass('email')}
        />
        {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
      </div>

      {submitError && <p className="text-sm text-red-600">{submitError}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-slate-800 px-6 py-3 text-lg font-semibold text-white hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? 'Sending…' : 'Get my estimate'}
      </button>
    </form>
  );
}