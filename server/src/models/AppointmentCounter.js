import mongoose from 'mongoose'

const appointmentCounterSchema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  day: { type: String, required: true },
  nextNumber: { type: Number, required: true, min: 1 },
}, { timestamps: true })

appointmentCounterSchema.index({ doctor: 1, day: 1 }, { unique: true })

export default mongoose.model('AppointmentCounter', appointmentCounterSchema)
