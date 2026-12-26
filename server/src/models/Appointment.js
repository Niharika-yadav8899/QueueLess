import mongoose from 'mongoose'

const appointmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true, index: true },
  scheduledAt: { type: Date, required: true, validate: { validator: (date) => date > new Date(), message: 'Appointment must be scheduled in the future' } },
  status: { type: String, enum: ['booked', 'checked_in', 'in_progress', 'waiting', 'serving', 'completed', 'cancelled'], default: 'booked', required: true },
  queueNumber: { type: Number, min: 1 },
  notes: { type: String, trim: true, maxlength: 1000 },
}, { timestamps: true })

appointmentSchema.index({ doctor: 1, scheduledAt: 1 }, { unique: true })
appointmentSchema.index({ patient: 1, scheduledAt: -1 })

export default mongoose.model('Appointment', appointmentSchema)
