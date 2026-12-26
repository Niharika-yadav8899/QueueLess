import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const serverDirectory = path.dirname(fileURLToPath(import.meta.url))
const { parsed: localEnvironment } = dotenv.config({ path: path.resolve(serverDirectory, '../.env') })

for (const key of ['STAFF_EMAIL', 'STAFF_PASSWORD_HASH', 'JWT_SECRET']) {
  if (!process.env[key]?.trim() && localEnvironment?.[key]?.trim()) {
    process.env[key] = localEnvironment[key]
  }
}

const [{ default: app }, { connectDatabase }] = await Promise.all([
  import('./app.js'),
  import('./config/database.js'),
])

const port = Number(process.env.PORT) || 5000

const server = app.listen(port, () => {
  console.log(`QueueLess API listening on http://localhost:${port}`)
})

connectDatabase().catch((error) => {
  console.error(`MongoDB connection unavailable: ${error.message}`)
})

function shutdown(signal) {
  console.log(`${signal} received; shutting down QueueLess API`)
  server.close(() => process.exit(0))
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
