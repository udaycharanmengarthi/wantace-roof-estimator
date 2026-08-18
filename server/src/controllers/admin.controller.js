import { z } from 'zod';
import { Config } from '../models/Config.js';
import { Lead } from '../models/Lead.js';
import { CALCULATION_QUESTION_KEYS, OPTION_REQUIRED_FIELDS } from '../services/calculator.js';

const CALCULATION_QUESTION_TYPES = {
  roof_area: 'number',
  material: 'select',
  pitch: 'select',
  layers: 'select',
  stories: 'select'
};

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

function validateConfigSemantics(data) {
  const err = (message) => ({ error: message });
  const num = (v) => (v === undefined || v === null ? null : Number(v));

  const { modifiers } = data;
  const wasteFactor = num(modifiers.waste_factor);
  const permitFee = num(modifiers.permit_flat_fee);
  const spread = num(modifiers.range_spread_pct);

  if (wasteFactor !== null && (Number.isNaN(wasteFactor) || wasteFactor < 0 || wasteFactor > 1)) {
    return err('waste_factor must be a decimal between 0 and 1 (e.g. 0.10 for 10%)');
  }
  if (permitFee !== null && (Number.isNaN(permitFee) || permitFee < 0)) {
    return err('permit_flat_fee must be a non-negative number');
  }
  if (spread !== null && (Number.isNaN(spread) || spread <= 0 || spread > 100)) {
    return err('range_spread_pct must be between 1 and 100');
  }

  const seenKeys = new Set();
  for (const q of data.questions) {
    if (seenKeys.has(q.key)) {
      return err(`Duplicate question key "${q.key}" — every question key must be unique`);
    }
    seenKeys.add(q.key);
    const min = num(q.min);
    const max = num(q.max);
    if (min !== null && max !== null && min > max) {
      return err(`${q.key || q.label}: min cannot exceed max`);
    }
    if (q.type === 'select') {
      const options = q.options || [];
      if (options.length === 0) {
        return err(`Select question "${q.label || q.key}" must have at least one choice`);
      }
      const seen = new Set();
      for (const o of options) {
        if (seen.has(o.value)) {
          return err(`${q.label || q.key}: duplicate option value "${o.value}"`);
        }
        seen.add(o.value);
        const rate = num(o.rate_per_sqft);
        const mult = num(o.multiplier);
        const tearOff = num(o.tear_off_per_sqft);
        for (const [name, v] of [['rate_per_sqft', rate], ['multiplier', mult], ['tear_off_per_sqft', tearOff]]) {
          if (v !== null && (Number.isNaN(v) || v < 0)) {
            return err(`${q.label || q.key} option "${o.value}": ${name} must be a non-negative number`);
          }
        }
      }
      const requiredPricingField = OPTION_REQUIRED_FIELDS[q.key];
      if (requiredPricingField) {
        for (const o of options) {
          const v = num(o[requiredPricingField]);
          if (v === null || Number.isNaN(v) || v < 0) {
            return err(`${q.label || q.key} choice "${o.value}": ${requiredPricingField} is required for pricing`);
          }
        }
      }
    }
  }

  for (const key of CALCULATION_QUESTION_KEYS) {
    const q = data.questions.find((item) => item.key === key);
    if (!q) {
      return err(`The pricing calculation requires a question with key "${key}"`);
    }
    if (q.active === false) {
      return err(`Question "${q.label || key}" drives the pricing calculation and cannot be inactive`);
    }
    if (q.required !== true) {
      return err(`Question "${q.label || key}" drives the pricing calculation and must be required`);
    }
    const expectedType = CALCULATION_QUESTION_TYPES[key];
    if (q.type !== expectedType) {
      return err(`Question "${q.label || key}" must be a "${expectedType}" question for the pricing calculation`);
    }
  }

  return null;
}

export async function updateConfig(req, res) {
  const parsed = configUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const semanticError = validateConfigSemantics(parsed.data);
  if (semanticError) {
    return res.status(400).json(semanticError);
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

  // Preserve the previous version as an inactive snapshot, then apply the new
  // content in place on the single active document. Public reads always see
  // exactly one active, complete configuration (old or new) — never a gap or
  // a duplicate-active state — because no multi-document transaction is
  // available on a standalone MongoDB.
  const previous = current.toObject();
  delete previous._id;
  delete previous.__v;
  previous.is_active = false;

  await Config.create(previous);

  const updated = await Config.findOneAndUpdate(
    { _id: current._id, is_active: true },
    { $inc: { config_version: 1 }, $set: { questions, modifiers: parsed.data.modifiers } },
    { new: true }
  );

  if (!updated) {
    return res.status(409).json({ error: 'Configuration changed while saving — please try again.' });
  }

  res.json(updated);
}

export async function getLeads(req, res) {
  const leads = await Lead.find().sort({ captured_at: -1 }).lean();
  res.json(leads);
}