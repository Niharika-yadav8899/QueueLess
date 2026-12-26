import mongoose from 'mongoose'

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  specialty: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  hospital: { type: String, trim: true, maxlength: 150 },
  city: { type: String, required: true, trim: true, maxlength: 100 },
  state: { type: String, trim: true, maxlength: 100 },
  experienceYears: { type: Number, min: 0, max: 80, default: 0 },
  consultationFee: { type: Number, min: 0, default: 0 },
  slotDurationMinutes: { type: Number, min: 5, max: 240, default: 15 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true })

doctorSchema.index({ specialty: 1, city: 1 })

export default mongoose.model('Doctor', doctorSchema)
