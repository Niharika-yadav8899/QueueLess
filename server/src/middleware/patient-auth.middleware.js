import jwt from 'jsonwebtoken'

export function requirePatientAuth(request, response, next) {
  const secret = process.env.JWT_SECRET?.trim()
  if (!secret) return response.status(503).json({ error: 'Authentication is not configured' })

  const authorization = request.get('authorization') || ''
  const [scheme, token] = authorization.split(' ')
  if (scheme !== 'Bearer' || !token) {
    return response.status(401).json({ error: 'A bearer token is required' })
  }

  try {
    const payload = jwt.verify(token, secret)
    if (payload.role !== 'patient' || typeof payload.sub !== 'string') {
      return response.status(401).json({ error: 'Invalid patient token' })
    }
    request.patient = { id: payload.sub }
    return next()
  } catch {
    return response.status(401).json({ error: 'Invalid or expired token' })
  }
}
