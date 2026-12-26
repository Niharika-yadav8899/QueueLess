import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const TOKEN_LIFETIME = '8h'
const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d\d\$[./A-Za-z0-9]{53}$/

export async function loginStaff(request, response) {
  const configuredEmail = process.env.STAFF_EMAIL?.trim().toLowerCase()
  const passwordHash = process.env.STAFF_PASSWORD_HASH?.trim()
  const jwtSecret = process.env.JWT_SECRET?.trim()

  if (!configuredEmail || !passwordHash || !BCRYPT_HASH_PATTERN.test(passwordHash) || !jwtSecret) {
    return response.status(503).json({ error: 'Staff authentication is not configured' })
  }

  const { email, password } = request.body || {}
  if (typeof email !== 'string' || typeof password !== 'string' || email.length > 254 || password.length < 1 || password.length > 128) {
    return response.status(400).json({ error: 'A valid email and password are required' })
  }

  try {
    const passwordMatches = await bcrypt.compare(password, passwordHash)
    if (email.trim().toLowerCase() !== configuredEmail || !passwordMatches) {
      return response.status(401).json({ error: 'Invalid staff email or password' })
    }

    const token = jwt.sign({ role: 'staff' }, jwtSecret, {
      subject: configuredEmail,
      expiresIn: TOKEN_LIFETIME,
    })
    return response.status(200).json({ message: 'Staff login successful', token, tokenType: 'Bearer', expiresIn: TOKEN_LIFETIME })
  } catch (error) {
    console.error('Staff login failed:', error)
    return response.status(500).json({ error: 'Unable to sign in right now' })
  }
}
