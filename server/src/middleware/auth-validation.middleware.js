const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^\+?[\d\s().-]{7,20}$/

export function validateRegistration(request, response, next) {
  const { fullName, email, phoneNumber, password } = request.body || {}
  const errors = []

  if (typeof fullName !== 'string' || fullName.trim().length < 2 || fullName.trim().length > 100) {
    errors.push({ field: 'fullName', message: 'Full name must be between 2 and 100 characters' })
  }
  if (typeof email !== 'string' || email.trim().length > 254 || !emailPattern.test(email.trim())) {
    errors.push({ field: 'email', message: 'Enter a valid email address' })
  }
  if (typeof phoneNumber !== 'string' || !phonePattern.test(phoneNumber.trim())) {
    errors.push({ field: 'phoneNumber', message: 'Enter a valid phone number' })
  }
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    errors.push({ field: 'password', message: 'Password must be at least 8 characters and no more than 72 UTF-8 bytes' })
  }

  if (errors.length) return response.status(400).json({ error: 'Validation failed', details: errors })

  request.validatedPatient = {
    name: fullName.trim(),
    email: email.trim().toLowerCase(),
    phone: phoneNumber.trim(),
    password,
  }
  return next()
}

export function validateLogin(request, response, next) {
  const { email, password } = request.body || {}
  const errors = []

  if (typeof email !== 'string' || email.trim().length > 254 || !emailPattern.test(email.trim())) {
    errors.push({ field: 'email', message: 'Enter a valid email address' })
  }
  if (typeof password !== 'string' || password.length === 0) {
    errors.push({ field: 'password', message: 'Password is required' })
  }

  if (errors.length) return response.status(400).json({ error: 'Validation failed', details: errors })

  request.validatedCredentials = { email: email.trim().toLowerCase(), password }
  return next()
}
