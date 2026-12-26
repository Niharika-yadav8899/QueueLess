import mongoose from 'mongoose'
import Appointment from '../models/Appointment.js'
import AppointmentCounter from '../models/AppointmentCounter.js'
import Doctor from '../models/Doctor.js'
import Patient from '../models/Patient.js'

function parseAppointmentDateTime(dateValue, timeValue) {
  if (typeof dateValue !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) return null
  if (typeof timeValue !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(timeValue)) return null

  const [year, month, day] = dateValue.split('-').map(Number)
  const [hour, minute] = timeValue.split(':').map(Number)
  const timestamp = Date.UTC(year, month - 1, day, hour, minute)
  const parsed = new Date(timestamp)

  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) return null
  return parsed
}

function publicAppointment(appointment) {
  return {
    id: appointment._id.toString(),
    doctor: appointment.doctor.toString(),
    scheduledAt: appointment.scheduledAt,
    status: appointment.status,
    queueNumber: appointment.queueNumber,
  }
}

function databaseUnavailable(response) {
  return mongoose.connection.readyState !== 1
    ? response.status(503).json({ error: 'Appointment service is temporarily unavailable because the database is not connected' })
    : null
}

export async function createAppointment(request, response) {
  const unavailableResponse = databaseUnavailable(response)
  if (unavailableResponse) return unavailableResponse

  const { doctorId, appointmentDate, appointmentTime } = request.body || {}
  if (typeof doctorId !== 'string' || !mongoose.isObjectIdOrHexString(doctorId)) {
    return response.status(400).json({ error: 'doctorId must be a valid ID' })
  }

  const scheduledAt = parseAppointmentDateTime(appointmentDate, appointmentTime)
  if (!scheduledAt) {
    return response.status(400).json({ error: 'appointmentDate must use YYYY-MM-DD and appointmentTime must use 24-hour HH:mm format' })
  }
  if (scheduledAt <= new Date()) {
    return response.status(400).json({ error: 'Appointment must be scheduled in the future' })
  }
  if (!mongoose.isObjectIdOrHexString(request.patient?.id)) {
    return response.status(401).json({ error: 'Invalid patient token' })
  }

  try {
    const patientExists = await Patient.exists({ _id: request.patient.id })
    if (!patientExists) return response.status(401).json({ error: 'Patient account no longer exists' })

    const doctor = await Doctor.findOne({ _id: doctorId, isActive: true }).select('_id')
    if (!doctor) return response.status(404).json({ error: 'Active doctor not found' })

    const existingAppointment = await Appointment.exists({ doctor: doctor._id, scheduledAt })
    if (existingAppointment) {
      return response.status(409).json({ error: 'This doctor is already booked for that date and time' })
    }

    const day = appointmentDate
    let counter
    try {
      counter = await AppointmentCounter.findOneAndUpdate(
        { doctor: doctor._id, day },
        { $inc: { nextNumber: 1 }, $setOnInsert: { doctor: doctor._id, day } },
        { new: true, upsert: true, setDefaultsOnInsert: true },
      )
    } catch (error) {
      // Concurrent first bookings can race to create the daily counter. Retry the atomic increment.
      if (error.code !== 11000) throw error
      counter = await AppointmentCounter.findOneAndUpdate(
        { doctor: doctor._id, day },
        { $inc: { nextNumber: 1 } },
        { new: true },
      )
    }

    const appointment = await Appointment.create({
      patient: request.patient.id,
      doctor: doctor._id,
      scheduledAt,
      queueNumber: counter.nextNumber,
    })

    return response.status(201).json({ message: 'Appointment booked successfully', appointment: publicAppointment(appointment) })
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({ error: 'This doctor is already booked for that date and time' })
    }
    if (error.name === 'ValidationError') {
      return response.status(400).json({ error: 'Appointment data is invalid' })
    }
    console.error('Failed to book appointment:', error)
    return response.status(500).json({ error: 'Unable to book the appointment right now' })
  }
}

export async function getMyAppointments(request, response) {
  const unavailableResponse = databaseUnavailable(response)
  if (unavailableResponse) return unavailableResponse
  if (!mongoose.isObjectIdOrHexString(request.patient?.id)) {
    return response.status(401).json({ error: 'Invalid patient token' })
  }

  try {
    const appointments = await Appointment.find({ patient: request.patient.id })
      .sort({ scheduledAt: 1 })
      .lean()

    return response.status(200).json({
      appointments: appointments.map((appointment) => ({
        id: appointment._id.toString(),
        doctor: appointment.doctor.toString(),
        scheduledAt: appointment.scheduledAt,
        status: appointment.status,
        queueNumber: appointment.queueNumber,
      })),
    })
  } catch (error) {
    console.error('Failed to fetch patient appointments:', error)
    return response.status(500).json({ error: 'Unable to retrieve appointments right now' })
  }
}

export async function cancelAppointment(request, response) {
  const unavailableResponse = databaseUnavailable(response)
  if (unavailableResponse) return unavailableResponse

  const { id } = request.params
  if (!mongoose.isObjectIdOrHexString(id)) {
    return response.status(400).json({ error: 'Appointment ID is invalid' })
  }
  if (!mongoose.isObjectIdOrHexString(request.patient?.id)) {
    return response.status(401).json({ error: 'Invalid patient token' })
  }

  try {
    const appointment = await Appointment.findOne({ _id: id, patient: request.patient.id })
    if (!appointment) {
      return response.status(404).json({ error: 'Appointment not found' })
    }
    if (appointment.status === 'cancelled' || appointment.status === 'completed') {
      return response.status(409).json({ error: `Appointment cannot be cancelled because it is ${appointment.status}` })
    }

    const updatedAppointment = await Appointment.findOneAndUpdate(
      { _id: id, patient: request.patient.id, status: { $nin: ['cancelled', 'completed'] } },
      { $set: { status: 'cancelled' } },
      { new: true, runValidators: true },
    )

    if (!updatedAppointment) {
      return response.status(409).json({ error: 'Appointment can no longer be cancelled' })
    }

    return response.status(200).json({
      message: 'Appointment cancelled successfully',
      appointment: publicAppointment(updatedAppointment),
    })
  } catch (error) {
    console.error('Failed to cancel appointment:', error)
    return response.status(500).json({ error: 'Unable to cancel the appointment right now' })
  }
}

const ALLOWED_STAFF_STATUSES = new Set(['waiting', 'serving', 'completed'])
const STATUS_TRANSITIONS = {
  booked: ['waiting'],
  checked_in: ['waiting', 'serving'],
  waiting: ['serving'],
  serving: ['completed'],
  in_progress: ['completed'],
  completed: [],
  cancelled: [],
}

export async function getTodayQueue(_request, response) {
  const unavailableResponse = databaseUnavailable(response)
  if (unavailableResponse) return unavailableResponse

  const now = new Date()
  const startOfDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  const startOfNextDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000)

  try {
    const appointments = await Appointment.find({ scheduledAt: { $gte: startOfDay, $lt: startOfNextDay } })
      .populate('patient', 'name')
      .populate('doctor', 'name')
      .sort({ doctor: 1, scheduledAt: 1 })
      .lean()

    const queue = appointments.map((appointment) => ({
      id: appointment._id.toString(),
      patientName: appointment.patient?.name || null,
      doctorName: appointment.doctor?.name || null,
      appointmentTime: appointment.scheduledAt,
      tokenNumber: appointment.queueNumber ?? null,
      status: appointment.status,
    }))

    queue.sort((a, b) => (a.doctorName || '').localeCompare(b.doctorName || '') || new Date(a.appointmentTime) - new Date(b.appointmentTime))
    return response.status(200).json({ appointments: queue })
  } catch (error) {
    console.error("Failed to fetch today's appointment queue:", error)
    return response.status(500).json({ error: "Unable to retrieve today's queue right now" })
  }
}

export async function updateAppointmentStatus(request, response) {
  const unavailableResponse = databaseUnavailable(response)
  if (unavailableResponse) return unavailableResponse

  const { id } = request.params
  if (!mongoose.isObjectIdOrHexString(id)) {
    return response.status(400).json({ error: 'Appointment ID is invalid' })
  }

  const { status } = request.body || {}
  if (typeof status !== 'string' || !ALLOWED_STAFF_STATUSES.has(status)) {
    return response.status(400).json({ error: 'status must be waiting, serving, or completed' })
  }

  try {
    const appointment = await Appointment.findById(id)
    if (!appointment) return response.status(404).json({ error: 'Appointment not found' })

    if (!STATUS_TRANSITIONS[appointment.status]?.includes(status)) {
      return response.status(409).json({ error: `Appointment cannot transition from ${appointment.status} to ${status}` })
    }

    const updatedAppointment = await Appointment.findOneAndUpdate(
      { _id: id, status: appointment.status },
      { $set: { status } },
      { new: true, runValidators: true },
    )
    if (!updatedAppointment) {
      return response.status(409).json({ error: 'Appointment status changed; refresh the queue and try again' })
    }

    return response.status(200).json({
      message: 'Appointment status updated successfully',
      appointment: publicAppointment(updatedAppointment),
    })
  } catch (error) {
    if (error.name === 'ValidationError') {
      return response.status(400).json({ error: 'Appointment status is invalid' })
    }
    console.error('Failed to update appointment status:', error)
    return response.status(500).json({ error: 'Unable to update appointment status right now' })
  }
}
