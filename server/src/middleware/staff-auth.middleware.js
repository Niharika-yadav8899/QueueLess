import jwt from 'jsonwebtoken'

export function requireStaffAuth(request, response, next) {
  const secret = process.env.JWT_SECRET?.trim()
  if (!secret) return response.status(503).json({ error: 'Staff authentication is not configured' })

  const authorization = request.get('authorization') || ''
  const [scheme, token] = authorization.split(' ')
  if (scheme !== 'Bearer' || !token) {
    return response.status(401).json({ error: 'A staff bearer token is required' })
  }

  try {
    const payload = jwt.verify(token, secret)
    if (payload.role !== 'staff' || typeof payload.sub !== 'string') {
      return response.status(403).json({ error: 'Staff access is required' })
    }
    request.staff = { id: payload.sub }
    return next()
  } catch {
    return response.status(401).json({ error: 'Invalid or expired staff token' })
  }
}
