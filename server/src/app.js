import cors from 'cors'
import express from 'express'
import healthRoutes from './routes/health.routes.js'
import authRoutes from './routes/auth.routes.js'
import doctorRoutes from './routes/doctor.routes.js'
import appointmentRoutes from './routes/appointment.routes.js'
import staffRoutes from './routes/staff.routes.js'
import { errorHandler } from './middleware/error.middleware.js'
import { notFound } from './middleware/not-found.middleware.js'

const app = express()

app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',').map((origin) => origin.trim()) || true }))
app.use(express.json({ limit: '1mb' }))
app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/doctors', doctorRoutes)
app.use('/api/appointments', appointmentRoutes)
app.use('/api/staff', staffRoutes)
app.use(notFound)
app.use(errorHandler)

export default app
