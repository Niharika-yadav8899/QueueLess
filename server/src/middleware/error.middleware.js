export function errorHandler(error, _request, response, _next) {
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'Request body contains invalid JSON' })
  }

  if (error.name === 'ValidationError') {
    const details = Object.values(error.errors).map(({ path, message }) => ({ field: path, message }))
    return response.status(400).json({ error: 'Validation failed', details })
  }

  if (error.name === 'CastError') {
    return response.status(400).json({ error: `Invalid value for ${error.path}` })
  }

  if (error.code === 11000) {
    return response.status(409).json({ error: 'A record with that value already exists', fields: Object.keys(error.keyPattern || {}) })
  }

  console.error(error)
  return response.status(error.statusCode || 500).json({
    error: error.statusCode ? error.message : 'Internal server error',
  })
}
