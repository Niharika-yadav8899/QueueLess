import { useCallback, useEffect, useState } from 'react'

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '')
const TOKEN_KEY = 'queueless.patientToken'
const PATIENT_KEY = 'queueless.patientProfile'
const STAFF_TOKEN_KEY = 'queueless.staffToken'

const steps = [
  { number: '01', title: 'Find your doctor', text: 'Browse trusted specialists and choose the care that feels right for you.', icon: 'doctor' },
  { number: '02', title: 'Choose a time', text: 'Pick an appointment slot that fits your day and confirm your visit.', icon: 'calendar' },
  { number: '03', title: 'Track your queue', text: 'See your queue progress and know when it is time to head in.', icon: 'clock' },
]

async function apiRequest(path, { token, onUnauthorized, ...options } = {}) {
  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new Error('Could not reach QueueLess. Check your connection and try again.')
  }

  let payload = {}
  try { payload = await response.json() } catch { /* An empty or non-JSON response gets a generic message below. */ }
  if ((response.status === 401 || response.status === 403) && token) onUnauthorized?.()
  if (!response.ok) throw new Error(payload.error || 'Something went wrong. Please try again.')
  return payload
}

function Icon({ name, size = 20 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  if (name === 'doctor') return <svg {...common}><circle cx="9" cy="8" r="3" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.8M17 14a5 5 0 0 1 3.5 4.8" /></svg>
  if (name === 'calendar') return <svg {...common}><rect x="3.5" y="5" width="17" height="16" rx="2.5" /><path d="M7.5 3v4M16.5 3v4M3.5 10h17M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" /></svg>
  if (name === 'clock') return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg>
  if (name === 'search') return <svg {...common}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>
  if (name === 'pin') return <svg {...common}><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.2" /></svg>
  return <svg {...common}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
}

function Brand() {
  return <a className="brand" href="#home" aria-label="QueueLess home"><span className="brand-mark"><svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M18 5.5a11 11 0 1 0 7.4 19.1L30 29" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /><path d="M18 12v12M12 18h12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg></span><span>Queue<span className="brand-light">Less</span></span></a>
}

function Header({ patient, onAccount, onSignOut }) {
  return <header className="site-header"><Brand /><nav className="main-nav" aria-label="Main navigation"><a className="active" href="#home">Home</a><a href="#doctors">Find Doctors</a><a href="#appointments">Appointments</a><a href="#contact">Contact</a></nav><div className="header-actions">{patient ? <><span className="welcome-name">Hi, {patient.fullName.split(' ')[0]}</span><button className="header-cta" type="button" onClick={onSignOut}>Sign out</button></> : <button className="header-cta" type="button" onClick={onAccount}>Sign in / Register <Icon name="arrow" size={16} /></button>}</div></header>
}

function SearchBar({ query, onQueryChange, location, onLocationChange }) {
  return <form className="doctor-search" onSubmit={(event) => event.preventDefault()} role="search"><label className="search-input-wrap"><Icon name="search" size={20} /><span className="sr-only">Search doctors or specialties</span><input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Doctor name or specialty" /></label><span className="search-divider" /><label className="location-input-wrap"><Icon name="pin" size={19} /><span className="sr-only">City</span><input aria-label="City" value={location} onChange={(event) => onLocationChange(event.target.value)} placeholder="City in India" /></label><button className="search-submit" type="submit" aria-label="Search doctors"><Icon name="search" size={19} /><span>Search</span></button></form>
}

function DoctorCard({ doctor, onBook }) {
  const initials = doctor.name.split(/\s+/).slice(-2).map((part) => part[0]).join('').toUpperCase()
  const fee = Number.isFinite(doctor.consultationFee) ? `₹${doctor.consultationFee.toLocaleString('en-IN')}` : 'Contact clinic'
  return <article className="doctor-card"><div className={`doctor-photo ${['rose', 'blue', 'lavender', 'mint', 'peach'][doctor.name.length % 5]}`}><span className="doctor-fallback" aria-hidden="true">{initials}</span><span className="available-pill"><i /> Active</span></div><div className="doctor-card-body"><div className="doctor-name-row"><div><h3 title={doctor.name}>{doctor.name}</h3><p className="specialty">{doctor.specialty}</p></div><span className="doctor-rating"><span>★</span></span></div><p className="doctor-location"><Icon name="pin" size={14} /> {doctor.city}{doctor.state ? `, ${doctor.state}` : ''}</p><p className="doctor-experience"><Icon name="doctor" size={16} /> {doctor.experienceYears ?? 0} years experience</p><div className="doctor-meta"><div><span className="meta-label">Consultation</span><strong>{fee}</strong></div><div className="availability"><span className="meta-label">Duration</span><strong>{doctor.slotDurationMinutes || 15} min</strong></div></div><button className="book-now" type="button" onClick={() => onBook(doctor)}>Book appointment <Icon name="arrow" size={16} /></button></div></article>
}

function AuthPanel({ mode, setMode, onSubmit, loading, error, onClose }) {
  return <section className="auth-panel" id="account" aria-labelledby="auth-title"><div className="auth-panel-heading"><div><div className="section-kicker">YOUR QUEUELESS ACCOUNT</div><h2 id="auth-title">{mode === 'register' ? 'Create your account' : 'Welcome back'}</h2></div><button className="panel-close" type="button" onClick={onClose} aria-label="Close account form">×</button></div><div className="auth-tabs"><button type="button" className={mode === 'login' ? 'selected' : ''} onClick={() => setMode('login')}>Sign in</button><button type="button" className={mode === 'register' ? 'selected' : ''} onClick={() => setMode('register')}>Register</button></div><form className="auth-form" onSubmit={onSubmit}>{mode === 'register' && <><label>Full name<input name="fullName" autoComplete="name" minLength="2" maxLength="100" required /></label><label>Phone number<input name="phoneNumber" type="tel" autoComplete="tel" maxLength="20" required /></label></>}<label>Email<input name="email" type="email" autoComplete="email" maxLength="254" required /></label><label>Password<input name="password" type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} minLength={mode === 'register' ? 8 : undefined} maxLength="72" required /></label><button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Sign in'}</button>{error && <p className="form-message error-message" role="alert">{error}</p>}</form></section>
}

function BookingPanel({ doctor, loading, error, success, onSubmit, onClose }) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
  return <section className="booking-panel" id="booking"><div className="booking-heading"><div><div className="section-kicker">BOOK A VISIT</div><h3>{doctor.name}</h3><p>{doctor.specialty} · {doctor.city}</p></div><button className="panel-close" type="button" onClick={onClose} aria-label="Close booking form">×</button></div><form className="booking-form" onSubmit={onSubmit}><label>Date<input type="date" name="appointmentDate" min={today} required /></label><label>Time<input type="time" name="appointmentTime" required /></label><button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Booking…' : 'Confirm appointment'}</button></form>{error && <p className="form-message error-message" role="alert">{error}</p>}{success && <p className="form-message success-message" role="status">{success}</p>}</section>
}

function PatientAppointments({ appointments, doctors, loading, error, onCancel, cancellingId, patient, onAccount }) {
    return <section className="appointments-section" id="appointments"><div className="appointments-copy"><div className="section-kicker">PLAN A VISIT</div><h2>Your care,<br />your calendar.</h2><p>Keep your upcoming visits in one place. Book or manage your appointments whenever you need.</p><button className="calendar-cta" type="button" onClick={() => document.getElementById('doctors')?.scrollIntoView({ behavior: 'smooth' })}>Find a doctor <Icon name="arrow" size={17} /></button></div><div className="calendar-card"><div className="calendar-heading"><div><span className="calendar-overline">YOUR APPOINTMENTS</span><h3>{patient ? `${appointments.length} visit${appointments.length === 1 ? '' : 's'}` : 'Sign in to continue'}</h3></div><span className="appointment-icon"><Icon name="calendar" size={19} /></span></div>{!patient ? <div className="appointments-empty"><p>Sign in to view and manage your appointments.</p><button className="text-link-button" type="button" onClick={onAccount}>Sign in or create an account <Icon name="arrow" size={15} /></button></div> : loading ? <p className="inline-state">Loading your appointments…</p> : error ? <p className="form-message error-message" role="alert">{error}</p> : appointments.length ? <div className="appointment-list">{appointments.map((appointment) => <article className="appointment-row" key={appointment.id}><span className="appointment-icon"><Icon name="clock" size={18} /></span><div className="appointment-row-info"><strong>{appointment.doctorName || doctors.find((doctor) => doctor.id === appointment.doctor)?.name || 'Doctor appointment'}</strong><small>{new Date(appointment.scheduledAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })}</small><span className={`status-chip status-${appointment.status}`}>{appointment.status.replace('_', ' ')}</span></div>{!['cancelled', 'completed'].includes(appointment.status) && <button className="cancel-button" type="button" disabled={cancellingId === appointment.id} onClick={() => onCancel(appointment)}>{cancellingId === appointment.id ? 'Cancelling…' : 'Cancel'}</button>}</article>)}</div> : <div className="appointments-empty"><p>No appointments yet. Find a doctor to plan your first visit.</p></div>}</div></section>
}

function StepCard({ step }) {
  return <article className="step-card"><div className="step-card-top"><span className="step-icon"><Icon name={step.icon} size={22} /></span><span className="step-number">{step.number}</span></div><h3>{step.title}</h3><p>{step.text}</p></article>
}

function Footer({ onStaff }) {
  return <footer className="site-footer" id="contact"><div className="footer-main"><div className="footer-brand"><Brand /><p>Better care starts with a better way to get there.</p></div><div className="footer-links"><div><strong>Explore</strong><a href="#home">Home</a><a href="#doctors">Find Doctors</a><a href="#appointments">Appointments</a></div><div><strong>Get in touch</strong><a href="mailto:hello@queueless.health">hello@queueless.health</a><span>Mon–Fri, 8 AM–6 PM</span><button className="staff-link" type="button" onClick={onStaff}>Staff portal</button></div></div><div className="footer-help"><span className="help-icon">?</span><span><strong>Need a hand?</strong><small>Our care team is here to help.</small></span><a href="mailto:hello@queueless.health" aria-label="Email QueueLess"><Icon name="arrow" size={17} /></a></div></div><div className="footer-bottom"><span>© 2025 QueueLess Health. All rights reserved.</span><span>Made for more human healthcare.</span></div></footer>
}

function allowedNextStatuses(status) {
  if (status === 'booked') return ['waiting']
  if (status === 'checked_in') return ['waiting', 'serving']
  if (status === 'waiting') return ['serving']
  if (status === 'serving' || status === 'in_progress') return ['completed']
  return []
}

function StaffPortal({ onBack }) {
  const [staffToken, setStaffToken] = useState(() => sessionStorage.getItem(STAFF_TOKEN_KEY) || '')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [queue, setQueue] = useState([])
  const [queueLoading, setQueueLoading] = useState(false)
  const [queueError, setQueueError] = useState('')
  const [queueMessage, setQueueMessage] = useState('')
  const [updatingId, setUpdatingId] = useState('')

  const endStaffSession = useCallback(() => {
    sessionStorage.removeItem(STAFF_TOKEN_KEY)
    setStaffToken('')
    setQueue([])
    setLoginError('Your staff session expired. Please sign in again.')
  }, [])

  const loadQueue = useCallback(async (activeToken = staffToken) => {
    if (!activeToken) return
    setQueueLoading(true)
    setQueueError('')
    try {
      const result = await apiRequest('/api/appointments/queue', { token: activeToken, onUnauthorized: endStaffSession })
      setQueue(result.appointments || [])
    } catch (error) {
      setQueueError(error.message)
    } finally {
      setQueueLoading(false)
    }
  }, [staffToken, endStaffSession])

  useEffect(() => {
    if (staffToken) loadQueue(staffToken)
  }, [staffToken, loadQueue])

  const signIn = async (event) => {
    event.preventDefault()
    setLoginLoading(true)
    setLoginError('')
    try {
      const result = await apiRequest('/api/staff/login', { method: 'POST', body: JSON.stringify({ email, password }) })
      sessionStorage.setItem(STAFF_TOKEN_KEY, result.token)
      setStaffToken(result.token)
      setPassword('')
      setQueueMessage('Staff sign-in successful.')
    } catch (error) {
      setLoginError(error.message)
    } finally {
      setLoginLoading(false)
    }
  }

  const updateStatus = async (appointment, status) => {
    setUpdatingId(appointment.id)
    setQueueError('')
    setQueueMessage('')
    try {
      await apiRequest(`/api/appointments/${appointment.id}/status`, {
        method: 'PATCH', token: staffToken, onUnauthorized: endStaffSession,
        body: JSON.stringify({ status }),
      })
      setQueueMessage(`${appointment.patientName || 'Appointment'} moved to ${status}.`)
      await loadQueue(staffToken)
    } catch (error) {
      setQueueError(error.message)
    } finally {
      setUpdatingId('')
    }
  }

  const signOut = () => {
    sessionStorage.removeItem(STAFF_TOKEN_KEY)
    setStaffToken('')
    setQueue([])
    setQueueMessage('You have signed out of the staff portal.')
  }

  return <div className="staff-page"><header className="staff-header"><Brand /><div className="staff-header-actions"><span>STAFF PORTAL</span>{staffToken && <button className="header-cta" type="button" onClick={signOut}>Sign out</button>}</div></header><main className="staff-main"><button className="staff-back" type="button" onClick={onBack}>← Back to QueueLess</button>{!staffToken ? <section className="staff-login-card"><span className="staff-login-icon"><Icon name="doctor" size={23} /></span><div className="section-kicker">QUEUE MANAGEMENT</div><h1>Staff sign in</h1><p>Sign in with your QueueLess staff account to manage today’s appointments.</p><form className="staff-login-form" onSubmit={signIn}><label>Email<input type="email" autoComplete="username" maxLength="254" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Password<input type="password" autoComplete="current-password" maxLength="128" value={password} onChange={(event) => setPassword(event.target.value)} required /></label><button className="auth-submit" type="submit" disabled={loginLoading}>{loginLoading ? 'Signing in…' : 'Sign in to dashboard'}</button>{loginError && <p className="form-message error-message" role="alert">{loginError}</p>}{queueMessage && <p className="form-message success-message" role="status">{queueMessage}</p>}</form></section> : <section className="staff-dashboard"><div className="staff-dashboard-heading"><div><div className="section-kicker">LIVE QUEUE</div><h1>Today’s appointments</h1><p>Review the schedule and update each patient’s queue status.</p></div><button className="queue-refresh" type="button" onClick={() => loadQueue()} disabled={queueLoading}>{queueLoading ? 'Refreshing…' : 'Refresh queue'}</button></div>{queueMessage && <p className="staff-banner staff-success" role="status">{queueMessage}</p>}{queueError && <p className="staff-banner staff-error" role="alert">{queueError}</p>}{queueLoading && !queue.length ? <div className="staff-empty">Loading today’s queue…</div> : queue.length ? <div className="queue-table-wrap"><table className="queue-table"><thead><tr><th>Patient</th><th>Doctor</th><th>Appointment time</th><th>Token</th><th>Status</th><th>Update status</th></tr></thead><tbody>{queue.map((appointment) => <tr key={appointment.id}><td data-label="Patient">{appointment.patientName || 'Patient unavailable'}</td><td data-label="Doctor">{appointment.doctorName || 'Doctor unavailable'}</td><td data-label="Appointment time">{new Date(appointment.appointmentTime).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' })}</td><td data-label="Token"><span className="queue-token">{appointment.tokenNumber ?? '—'}</span></td><td data-label="Status"><span className={`status-chip status-${appointment.status}`}>{appointment.status.replace('_', ' ')}</span></td><td data-label="Update status"><div className="queue-actions">{allowedNextStatuses(appointment.status).map((status) => <button type="button" key={status} disabled={updatingId === appointment.id} onClick={() => updateStatus(appointment, status)}>{updatingId === appointment.id ? 'Updating…' : status}</button>)}{allowedNextStatuses(appointment.status).length === 0 && <span className="queue-done">No action</span>}</div></td></tr>)}</tbody></table></div> : !queueError && <div className="staff-empty">There are no appointments scheduled for today.</div>}</section>}</main></div>
}

function App() {
  const [staffMode, setStaffMode] = useState(false)
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const [doctors, setDoctors] = useState([])
  const [doctorsLoading, setDoctorsLoading] = useState(true)
  const [doctorsError, setDoctorsError] = useState('')
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '')
  const [patient, setPatient] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(PATIENT_KEY) || 'null') } catch { return null }
  })
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState('')
  const [appointments, setAppointments] = useState([])
  const [appointmentsLoading, setAppointmentsLoading] = useState(false)
  const [appointmentsError, setAppointmentsError] = useState('')
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingError, setBookingError] = useState('')
  const [bookingSuccess, setBookingSuccess] = useState('')
  const [cancellingId, setCancellingId] = useState('')
  const [notice, setNotice] = useState('')

  const expireSession = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(PATIENT_KEY)
    setToken('')
    setPatient(null)
    setAppointments([])
    setAppointmentsError('Your session expired. Please sign in again.')
    setAuthMode('login')
    setAuthError('Your session expired. Please sign in again.')
    setAuthOpen(true)
  }, [])

  const loadAppointments = useCallback(async (activeToken = token) => {
    if (!activeToken) return
    setAppointmentsLoading(true)
    setAppointmentsError('')
    try {
      const result = await apiRequest('/api/appointments/my', { token: activeToken, onUnauthorized: expireSession })
      setAppointments(result.appointments || [])
    } catch (error) {
      setAppointmentsError(error.message)
    } finally {
      setAppointmentsLoading(false)
    }
  }, [token, expireSession])

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(async () => {
      setDoctorsLoading(true)
      setDoctorsError('')
      const city = location.trim()
      const term = query.trim()
      const requests = []
      if (term) {
        for (const field of ['name', 'specialty']) {
          const params = new URLSearchParams({ [field]: term })
          if (city) params.set('city', city)
          requests.push(apiRequest(`/api/doctors?${params}`))
        }
      } else {
        const params = new URLSearchParams()
        if (city) params.set('city', city)
        requests.push(apiRequest(`/api/doctors${params.size ? `?${params}` : ''}`))
      }
      try {
        const results = await Promise.all(requests)
        if (!active) return
        const uniqueDoctors = new Map()
        results.flatMap((result) => result.doctors || []).forEach((doctor) => uniqueDoctors.set(doctor.id, doctor))
        setDoctors([...uniqueDoctors.values()])
      } catch (error) {
        if (active) {
          setDoctors([])
          setDoctorsError(error.message)
        }
      } finally {
        if (active) setDoctorsLoading(false)
      }
    }, 250)
    return () => { active = false; window.clearTimeout(timer) }
  }, [query, location])

  useEffect(() => {
    if (token) loadAppointments(token)
  }, [token, loadAppointments])

  const onAuthSubmit = async (event) => {
    event.preventDefault()
    setAuthLoading(true)
    setAuthError('')
    setNotice('')
    const form = new FormData(event.currentTarget)
    const register = authMode === 'register'
    const body = register
      ? { fullName: form.get('fullName'), email: form.get('email'), phoneNumber: form.get('phoneNumber'), password: form.get('password') }
      : { email: form.get('email'), password: form.get('password') }
    let registered = false
    try {
      if (register) {
        await apiRequest('/api/auth/register', { method: 'POST', body: JSON.stringify(body) })
        registered = true
      }
      const result = await apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: body.email, password: body.password }) })
      sessionStorage.setItem(TOKEN_KEY, result.token)
      sessionStorage.setItem(PATIENT_KEY, JSON.stringify(result.patient))
      setToken(result.token)
      setPatient(result.patient)
      setAuthOpen(false)
      setNotice(register ? 'Your account is ready. You are signed in.' : 'You are signed in.')
      setAuthError('')
      event.currentTarget.reset()
    } catch (error) {
      if (registered) {
        setAuthMode('login')
        setAuthError(`Your account was created, but sign-in did not finish. Please sign in: ${error.message}`)
      } else {
        setAuthError(error.message)
      }
    } finally {
      setAuthLoading(false)
    }
  }

  const openAccount = () => {
    setAuthOpen(true)
    setAuthError('')
    window.setTimeout(() => document.getElementById('account')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 0)
  }

  const signOut = () => {
    sessionStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(PATIENT_KEY)
    setToken('')
    setPatient(null)
    setAppointments([])
    setNotice('You have signed out.')
  }

  const bookDoctor = (doctor) => {
    setSelectedDoctor(doctor)
    setBookingError('')
    setBookingSuccess('')
    if (!token) {
      setAuthMode('login')
      openAccount()
      setAuthError('Sign in or register before booking an appointment.')
      return
    }
    window.setTimeout(() => document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 0)
  }

  const submitBooking = async (event) => {
    event.preventDefault()
    if (!token || !selectedDoctor) return
    const bookingForm = event.currentTarget
    setBookingLoading(true)
    setBookingError('')
    setBookingSuccess('')
    const form = new FormData(bookingForm)
    try {
      const selectedDate = String(form.get('appointmentDate'))
      const selectedTime = String(form.get('appointmentTime'))
      const indiaAppointmentTime = new Date(`${selectedDate}T${selectedTime}:00+05:30`)
      const appointmentDate = indiaAppointmentTime.toISOString().slice(0, 10)
      const appointmentTime = indiaAppointmentTime.toISOString().slice(11, 16)
      const result = await apiRequest('/api/appointments', {
        method: 'POST', token, onUnauthorized: expireSession,
        body: JSON.stringify({ doctorId: selectedDoctor.id, appointmentDate, appointmentTime }),
      })
      setBookingSuccess(`Appointment booked. Your token number is ${result.appointment.queueNumber}.`)
      setNotice(`Appointment booked with ${selectedDoctor.name}.`)
      bookingForm.reset()
      await loadAppointments(token)
    } catch (error) {
      setBookingError(error.message)
    } finally {
      setBookingLoading(false)
    }
  }

  const cancelAppointment = async (appointment) => {
    if (!token) return
    setCancellingId(appointment.id)
    setAppointmentsError('')
    try {
      await apiRequest(`/api/appointments/${appointment.id}/cancel`, { method: 'PATCH', token, onUnauthorized: expireSession })
      setNotice('Appointment cancelled.')
      await loadAppointments(token)
    } catch (error) {
      setAppointmentsError(error.message)
    } finally {
      setCancellingId('')
    }
  }

  const displayedCount = doctors.length

  if (staffMode) return <StaffPortal onBack={() => setStaffMode(false)} />

  return <div className="page" id="home"><Header patient={patient} onAccount={openAccount} onSignOut={signOut} />{notice && <div className="global-notice" role="status">{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss message">×</button></div>}<main><section className="hero"><div className="hero-copy"><div className="hero-kicker"><span className="hero-kicker-icon"><Icon name="doctor" size={15} /></span> HEALTHCARE, ON YOUR TIME</div><h1>Skip the Wait.<br />Book Your Doctor<br /><span>Appointment.</span></h1><p>Find trusted doctors, book a hospital appointment with ease, and keep track of your queue from wherever you are.</p><a className="button-primary" href="#doctors">Book Appointment <Icon name="arrow" size={18} /></a><div className="hero-proof"><span className="proof-avatars"><i>J</i><i>A</i><i>M</i></span><span><strong>A calmer way to get care</strong><small>Appointments made simple with QueueLess</small></span></div></div><div className="hero-visual"><div className="hero-backdrop" /><div className="hero-photo-frame"><img src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=1100&q=88" alt="Doctor in a bright, modern clinic" /><div className="hero-photo-overlay" /><div className="hero-note"><span className="hero-note-icon"><Icon name="clock" size={19} /></span><span><strong>Your time matters.</strong><small>Stay in the loop as your queue moves.</small></span></div></div><div className="hero-plus plus-one">+</div><div className="hero-plus plus-two">+</div><div className="hero-orbit" /></div></section>

    {authOpen && <AuthPanel mode={authMode} setMode={(mode) => { setAuthMode(mode); setAuthError('') }} onSubmit={onAuthSubmit} loading={authLoading} error={authError} onClose={() => setAuthOpen(false)} />}

    <section className="find-section" id="doctors"><div className="find-heading"><div><div className="section-kicker">THE RIGHT CARE, CLOSER</div><h2>Find a doctor who gets you.</h2></div><a className="text-link" href="#doctors">Explore all doctors <Icon name="arrow" size={16} /></a></div><SearchBar query={query} onQueryChange={setQuery} location={location} onLocationChange={setLocation} /><div className="doctor-section-heading"><div><h3>Available specialists</h3><small className="doctor-demo-note">Doctors listed from the QueueLess directory</small></div><span>{doctorsLoading ? 'Searching…' : `${displayedCount} doctors`} <i /> Active directory</span></div>{doctorsError && <p className="form-message error-message" role="alert">{doctorsError}</p>}<div className="doctor-grid">{doctorsLoading && !doctors.length ? <p className="empty-results">Loading doctors…</p> : doctors.length ? doctors.map((doctor) => <DoctorCard doctor={doctor} key={doctor.id} onBook={bookDoctor} />) : !doctorsError && <p className="empty-results">No doctors match that search. Try another name, specialty, or city.</p>}</div>{selectedDoctor && token && <BookingPanel doctor={selectedDoctor} loading={bookingLoading} error={bookingError} success={bookingSuccess} onSubmit={submitBooking} onClose={() => setSelectedDoctor(null)} />}</section>

    <PatientAppointments appointments={appointments} doctors={doctors} loading={appointmentsLoading} error={appointmentsError} onCancel={cancelAppointment} cancellingId={cancellingId} patient={patient} onAccount={openAccount} />

    <section className="how-section" id="how-it-works"><div className="how-heading"><div className="section-kicker">A BETTER VISIT, STEP BY STEP</div><h2>Less waiting. More caring.</h2><p>Simple from the first search to the moment you see your doctor.</p></div><div className="steps-grid">{steps.map((step) => <StepCard step={step} key={step.number} />)}</div></section></main><Footer onStaff={() => setStaffMode(true)} /></div>
}

export default App
