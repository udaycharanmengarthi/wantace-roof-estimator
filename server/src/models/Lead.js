import mongoose from 'mongoose';

const LeadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  answers: { type: mongoose.Schema.Types.Mixed, required: true },
  config_version: { type: Number, required: true },
  estimate_low: { type: Number, required: true },
  estimate_high: { type: Number, required: true }
}, { timestamps: { createdAt: 'captured_at', updatedAt: false } });

export const Lead = mongoose.model('Lead', LeadSchema);