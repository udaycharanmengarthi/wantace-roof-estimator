import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Config } from '../models/Config.js';
import { Lead } from '../models/Lead.js';

dotenv.config();

const num = (v) => (v === undefined || v === null ? v : Number(v));

const normalizeOptions = (options = []) =>
  options.map((opt) => ({
    ...opt,
    rate_per_sqft: num(opt.rate_per_sqft),
    multiplier: num(opt.multiplier),
    tear_off_per_sqft: num(opt.tear_off_per_sqft)
  }));

const seedConfig = {
  config_version: 3,
  is_active: true,
  business: { name: 'Northline Roofing & Exteriors', region: 'Columbus, OH', currency: 'USD' },
  questions: [
    {
      key: 'roof_area',
      label: 'Roughly how big is your roof?',
      type: 'number',
      unit: 'sq ft',
      required: true,
      min: 300,
      max: 12000,
      active: true,
      order: 1
    },
    {
      key: 'material',
      label: 'What material do you want?',
      type: 'select',
      required: true,
      active: true,
      order: 2,
      options: normalizeOptions([
        { value: 'asphalt_3tab', label: 'Asphalt shingle - 3-tab', rate_per_sqft: 4.25 },
        { value: 'asphalt_arch', label: 'Asphalt shingle - architectural', rate_per_sqft: 5.90 },
        { value: 'metal_standing', label: 'Standing seam metal', rate_per_sqft: 12.40 },
        { value: 'cedar_shake', label: 'Cedar shake', rate_per_sqft: 11.10 }
      ])
    },
    {
      key: 'pitch',
      label: 'How steep is the roof?',
      type: 'select',
      required: true,
      active: true,
      order: 3,
      options: normalizeOptions([
        { value: 'low', label: 'Low - you could walk on it', multiplier: 1.0 },
        { value: 'medium', label: 'Medium', multiplier: 1.12 },
        { value: 'steep', label: 'Steep - not walkable', multiplier: 1.30 }
      ])
    },
    {
      key: 'layers',
      label: 'How many layers of old roofing are on there now?',
      type: 'select',
      required: true,
      active: true,
      order: 4,
      options: normalizeOptions([
        { value: '0', label: 'None - new build', tear_off_per_sqft: 0 },
        { value: '1', label: 'One layer', tear_off_per_sqft: 1.15 },
        { value: '2', label: 'Two or more layers', tear_off_per_sqft: 2.05 }
      ])
    },
    {
      key: 'stories',
      label: 'How many stories is the house?',
      type: 'select',
      required: true,
      active: true,
      order: 5,
      options: normalizeOptions([
        { value: '1', label: 'Single storey', multiplier: 1.0 },
        { value: '2', label: 'Two storeys', multiplier: 1.08 },
        { value: '3', label: 'Three or more', multiplier: 1.18 }
      ])
    }
  ],
  modifiers: {
    waste_factor: 0.10,
    permit_flat_fee: 350,
    range_spread_pct: 12
  }
};

const seedLeads = [
  {
    name: 'Ana Ruiz',
    phone: '+1-614-555-0148',
    email: 'aruiz@example.com',
    config_version: 3,
    answers: { roof_area: 2100, material: 'asphalt_arch', pitch: 'medium', layers: '1', stories: '2' },
    estimate_low: 21480,
    estimate_high: 27260,
    captured_at: new Date('2026-06-02T14:20:11Z')
  },
  {
    name: 'Bill Tanner',
    phone: '+1-614-555-0192',
    email: 'btanner@example.com',
    config_version: 1,
    answers: { roof_area: 1450, material: 'slate_natural', pitch: 'steep', chimney_count: 2, gutter_replace: 'yes' },
    estimate_low: 38900,
    estimate_high: 44100,
    captured_at: new Date('2026-03-18T09:02:44Z')
  },
  {
    name: 'Priya Nair',
    phone: '+1-614-555-0177',
    email: 'pnair@example.com',
    config_version: 3,
    answers: { roof_area: 900, material: 'metal_standing', pitch: 'low', layers: '0', stories: '1' },
    estimate_low: 12240,
    estimate_high: 15530,
    captured_at: new Date('2026-07-11T18:47:03Z')
  }
];

async function seed() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not set in environment');
  }
  await mongoose.connect(uri);
  console.log(`Seeding database at ${uri}`);

  await Config.deleteMany({});
  await Lead.deleteMany({});

  await Config.create(seedConfig);
  await Lead.insertMany(seedLeads);

  console.log('Seed complete: 1 config (v3) and 3 leads inserted.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});