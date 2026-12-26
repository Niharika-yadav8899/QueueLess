import mongoose from 'mongoose'
import { getDatabaseStatus } from '../config/database.js'

export function getHealth(_request, response) {
  const database = getDatabaseStatus()
  const apiReady = mongoose.connection.readyState !== 2 && mongoose.connection.readyState !== 3

  response.status(database.connected ? 200 : 503).json({
    status: database.connected ? 'ok' : 'degraded',
    service: 'queueless-api',
    database,
    api: { ready: apiReady },
  })
}
