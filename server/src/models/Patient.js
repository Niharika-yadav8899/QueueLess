import mongoose from 'mongoose'

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  passwordHash: { type: String, required: true, select: false, minlength: 20 },
  phone: { type: String, required: true, trim: true, maxlength: 20, match: /^\+?[\d\s().-]{7,20}$/ },
  dateOfBirth: { type: Date, validate: { validator: (date) => !date || date <= new Date(), message: 'Date of birth cannot be in the future' } },
}, { timestamps: true })

export default mongoose.model('Patient', patientSchema)
