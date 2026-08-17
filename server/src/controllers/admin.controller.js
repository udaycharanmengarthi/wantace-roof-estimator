import { z } from 'zod';
import { Config } from '../models/Config.js';
import { Lead } from '../models/Lead.js';

const nullableNumber = z.preprocess(
  (v) => (v === null || v === undefined || v === '' ? undefined : Number(v)),
  z.number().optional()
);

const optionSchema = z
  .object({
    value: z.string().min(1),
    label: z.string().min(1),
    rate_per_sqft: nullableNumber,
    multiplier: nullableNumber,
    tear_off_per_sqft: nullableNumber
  })
  .passthrough();

const questionSchema = z
  .object({
    key: z.string().min(1),
    label: z.string().min(1),
    type: z.enum(['number', 'select']),
    unit: z.union([z.string(), z.null()]).optional(),
    required: z.boolean().optional(),
    min: nullableNumber,
    max: nullableNumber,
    active: z.boolean().optional(),
    order: z.number(),
    options: z.array(optionSchema).optional()
  })
  .passthrough();

const configUpdateSchema = z.object({
  questions: z.array(questionSchema).min(1),
  modifiers: z
    .object({
      waste_factor: nullableNumber,
      permit_flat_fee: nullableNumber,
      range_spread_pct: nullableNumber
    })
    .passthrough()
});

export async function getAdminConfig(req, res) {
  const config = await Config.findOne({ is_active: true }).lean();
  if (!config) {
    return res.status(404).json({ error: 'No active configuration found' });
  }
  res.json(config);
}

export async function updateConfig(req, res) {
  const parsed = configUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const current = await Config.findOne({ is_active: true });
  if (!current) {
    return res.status(404).json({ error: 'No active configuration found' });
  }

  const questions = parsed.data.questions.map((q) => {
    const { options, ...rest } = q;
    return {
      ...rest,
      options: options
        ? options.map((o) => ({
            ...o,
            rate_per_sqft: o.rate_per_sqft ?? undefined,
            multiplier: o.multiplier ?? undefined,
            tear_off_per_sqft: o.tear_off_per_sqft ?? undefined
          }))
        : undefined
    };
  });

  const nextVersion = current.config_version + 1;

  current.is_active = false;
  await current.save();

  const created = await Config.create({
    config_version: nextVersion,
    is_active: true,
    business: current.business,
    questions,
    modifiers: parsed.data.modifiers
  });

  res.json(created);
}

export async function getLeads(req, res) {
  const leads = await Lead.find().sort({ captured_at: -1 }).lean();
  res.json(leads);
}