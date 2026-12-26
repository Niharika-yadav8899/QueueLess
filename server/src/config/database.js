import mongoose from 'mongoose'

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI?.trim()

  if (!uri) {
    console.warn('MONGODB_URI is empty. API is running without a database connection.')
    return false
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
  console.log(`MongoDB connected to database: ${mongoose.connection.name}`)
  return true
}

export function getDatabaseStatus() {
  const state = mongoose.connection.readyState
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting']
  return {
    connected: state === 1,
    state: states[state] || 'unknown',
    database: state === 1 ? mongoose.connection.name : null,
  }
}

mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'))
mongoose.connection.on('error', (error) => console.error(`MongoDB error: ${error.message}`))
