import { Config } from '../models/Config.js';

export async function getPublicConfig(req, res) {
  const config = await Config.findOne({ is_active: true }).lean();

  if (!config) {
    return res.status(404).json({ error: 'No active configuration found' });
  }

  const questions = config.questions
    .filter((q) => q.active)
    .sort((a, b) => a.order - b.order)
    .map(({ key, label, type, unit, required, min, max, options }) => ({
      key,
      label,
      type,
      unit: unit ?? null,
      required,
      min: min ?? null,
      max: max ?? null,
      options: options || []
    }));

  res.json({
    config_version: config.config_version,
    business: config.business,
    questions
  });
}