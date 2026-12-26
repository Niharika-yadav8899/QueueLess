import 'dotenv/config'
import mongoose from 'mongoose'
import Doctor from '../src/models/Doctor.js'
import { connectDatabase } from '../src/config/database.js'

const doctors = [
  {
    name: 'Dr. Ananya Reddy',
    email: 'ananya.reddy.demo@queueless.test',
    specialty: 'Cardiology',
    city: 'Hyderabad',
    state: 'Telangana',
    experienceYears: 12,
    consultationFee: 800,
    slotDurationMinutes: 15,
    isActive: true,
  },
  {
    name: 'Dr. Rahul Sharma',
    email: 'rahul.sharma.demo@queueless.test',
    specialty: 'Dermatology',
    city: 'Hyderabad',
    state: 'Telangana',
    experienceYears: 9,
    consultationFee: 600,
    slotDurationMinutes: 15,
    isActive: true,
  },
  {
    name: 'Dr. Priya Nair',
    email: 'priya.nair.demo@queueless.test',
    specialty: 'Neurology',
    city: 'Bengaluru',
    state: 'Karnataka',
    experienceYears: 15,
    consultationFee: 1000,
    slotDurationMinutes: 15,
    isActive: true,
  },
  {
    name: 'Dr. Arjun Rao',
    email: 'arjun.rao.demo@queueless.test',
    specialty: 'Pediatrics',
    city: 'Hyderabad',
    state: 'Telangana',
    experienceYears: 8,
    consultationFee: 500,
    slotDurationMinutes: 15,
    isActive: true,
  },
  {
    name: 'Dr. Sneha Kapoor',
    email: 'sneha.kapoor.demo@queueless.test',
    specialty: 'General Medicine',
    city: 'Mumbai',
    state: 'Maharashtra',
    experienceYears: 11,
    consultationFee: 450,
    slotDurationMinutes: 15,
    isActive: true,
  },
]

async function seedDoctors() {
  const connected = await connectDatabase()
  if (!connected) throw new Error('Database connection is not configured')

  let inserted = 0
  let alreadyExisted = 0

  for (const doctor of doctors) {
    const result = await Doctor.updateOne(
      {
        $or: [
          { email: doctor.email },
          { name: doctor.name, city: doctor.city },
        ],
      },
      { $setOnInsert: doctor },
      { upsert: true, runValidators: true },
    )

    if (result.upsertedCount === 1) inserted += 1
    else alreadyExisted += 1
  }

  console.log(`Doctor seed complete: ${inserted} inserted, ${alreadyExisted} already existed.`)
}

try {
  await seedDoctors()
} catch (error) {
  console.error(`Doctor seed failed: ${error.message}`)
  process.exitCode = 1
} finally {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect()
}
