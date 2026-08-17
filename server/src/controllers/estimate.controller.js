import { z } from 'zod';
import { Config } from '../models/Config.js';
import { Lead } from '../models/Lead.js';
import { calculateEstimate } from '../services/calculator.js';

const contactSchema = z.object({
  name: z.string().trim().min(1, 'name is required'),
  phone: z.string().trim().min(1, 'phone is required'),
  email: z.string().trim().email('email must be a valid email address'),
  answers: z.record(z.any()).refine((v) => typeof v === 'object' && !Array.isArray(v), 'answers must be an object')
});

function validateAnswers(questions, answers) {
  const active = questions.filter((q) => q.active);

  for (const q of active) {
    const value = answers[q.key];
    const isEmpty = value === undefined || value === null || value === '';

    if (q.required && isEmpty) {
      return { error: `${q.key} is required` };
    }

    if (q.type === 'number' && !isEmpty) {
      const n = Number(value);
      if (Number.isNaN(n)) {
        return { error: `${q.key} must be a number` };
      }
      const exceedsMin = q.min != null && n < q.min;
      const exceedsMax = q.max != null && n > q.max;
      if (exceedsMin || exceedsMax) {
        const bounds = q.min != null && q.max != null
          ? `${q.min} and ${q.max}`
          : q.min != null
            ? `at least ${q.min}`
            : `at most ${q.max}`;
        return { error: `${q.key} must be between ${bounds}` };
      }
    }

    if (q.type === 'select' && !isEmpty) {
      const valid = (q.options || []).some((opt) => opt.value === value);
      if (!valid) {
        return { error: `${q.key} has an invalid option value` };
      }
    }
  }

  return null;
}

export async function createEstimate(req, res) {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const { name, phone, email, answers } = parsed.data;

  const config = await Config.findOne({ is_active: true }).lean();
  if (!config) {
    return res.status(404).json({ error: 'No active configuration found' });
  }

  const validationError = validateAnswers(config.questions, answers);
  if (validationError) {
    return res.status(400).json(validationError);
  }

  const { estimate_low, estimate_high } = calculateEstimate(config, answers);

  const lead = await Lead.create({
    name,
    phone,
    email,
    answers,
    config_version: config.config_version,
    estimate_low,
    estimate_high
  });

  res.status(201).json({
    estimate_low,
    estimate_high,
    config_version: lead.config_version
  });
}