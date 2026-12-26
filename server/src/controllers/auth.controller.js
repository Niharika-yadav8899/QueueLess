import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import Patient from '../models/Patient.js'

const PASSWORD_ROUNDS = 12
const TOKEN_LIFETIME = '7d'

function checkAuthReadiness(response) {
  if (mongoose.connection.readyState !== 1) {
    response.status(503).json({ error: 'Patient authentication is temporarily unavailable because the database is not connected' })
    return false
  }
  if (!process.env.JWT_SECRET?.trim()) {
    response.status(503).json({ error: 'Patient authentication is not configured; set JWT_SECRET' })
    return false
  }
  return true
}

function publicPatient(patient) {
  return {
    id: patient._id.toString(),
    fullName: patient.name,
    email: patient.email,
    phoneNumber: patient.phone,
  }
}

export async function registerPatient(request, response) {
  if (!checkAuthReadiness(response)) return

  const { name, email, phone, password } = request.validatedPatient
  const existingPatient = await Patient.exists({ email })
  if (existingPatient) return response.status(409).json({ error: 'An account with this email already exists' })

  const passwordHash = await bcrypt.hash(password, PASSWORD_ROUNDS)
  const patient = await Patient.create({ name, email, phone, passwordHash })

  return response.status(201).json({ message: 'Patient registered successfully', patient: publicPatient(patient) })
}

export async function loginPatient(request, response) {
  if (!checkAuthReadiness(response)) return

  const { email, password } = request.validatedCredentials
  const patient = await Patient.findOne({ email }).select('+passwordHash')
  if (!patient || !(await bcrypt.compare(password, patient.passwordHash))) {
    return response.status(401).json({ error: 'Invalid email or password' })
  }

  const token = jwt.sign({ role: 'patient' }, process.env.JWT_SECRET.trim(), {
    subject: patient._id.toString(),
    expiresIn: TOKEN_LIFETIME,
  })

  return response.status(200).json({ message: 'Login successful', token, tokenType: 'Bearer', expiresIn: TOKEN_LIFETIME, patient: publicPatient(patient) })
}
