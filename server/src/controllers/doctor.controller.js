import mongoose from 'mongoose'
import Doctor from '../models/Doctor.js'

const SEARCH_FIELDS = ['name', 'specialty', 'city']
const MAX_SEARCH_LENGTH = 100

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function readSearchFilters(query) {
  const filters = {}

  for (const key of Object.keys(query)) {
    if (!SEARCH_FIELDS.includes(key)) {
      return { error: `Unsupported query parameter: ${key}` }
    }
  }

  for (const field of SEARCH_FIELDS) {
    if (query[field] === undefined) continue

    if (typeof query[field] !== 'string') {
      return { error: `${field} must be a single string` }
    }

    const value = query[field].trim()
    if (value.length > MAX_SEARCH_LENGTH) {
      return { error: `${field} must be ${MAX_SEARCH_LENGTH} characters or fewer` }
    }

    if (value) filters[field] = new RegExp(escapeRegex(value), 'i')
  }

  return { filters }
}

export async function getDoctors(request, response) {
  const { filters, error } = readSearchFilters(request.query)
  if (error) return response.status(400).json({ error })

  if (mongoose.connection.readyState !== 1) {
    return response.status(503).json({ error: 'Doctor directory is temporarily unavailable because the database is not connected' })
  }

  try {
    const doctors = await Doctor.find({ isActive: true, ...filters })
      .select('name specialty hospital city state experienceYears consultationFee slotDurationMinutes isActive')
      .sort({ name: 1 })
      .lean()

    return response.status(200).json({
      doctors: doctors.map(({ _id, ...doctor }) => ({ id: _id.toString(), ...doctor })),
    })
  } catch (databaseError) {
    console.error('Failed to fetch doctors:', databaseError)
    return response.status(500).json({ error: 'Unable to retrieve doctors right now' })
  }
}
