import { useState } from 'react'

const doctors = [
  { name: 'Dr. Ananya Reddy', specialty: 'Cardiology', city: 'Hyderabad', state: 'Telangana', experience: '12 years experience', fee: '\u20B9800', availabilityLabel: 'Available Today', availabilityTime: '10:30 AM', image: 'photo-1559839734-2b71ea197ec2', tone: 'rose', initials: 'AR' },
  { name: 'Dr. Rahul Sharma', specialty: 'Dermatology', city: 'Hyderabad', state: 'Telangana', experience: '9 years experience', fee: '\u20B9600', availabilityLabel: 'Available Today', availabilityTime: '12:00 PM', image: 'photo-1612349317150-e413f6a5b16d', tone: 'blue', initials: 'RS' },
  { name: 'Dr. Priya Nair', specialty: 'Neurology', city: 'Bengaluru', state: 'Karnataka', experience: '15 years experience', fee: '\u20B91,000', availabilityLabel: 'Next Available Tomorrow', availabilityTime: '9:00 AM', image: 'photo-1594824476967-48c8b964273f', tone: 'lavender', initials: 'PN' },
  { name: 'Dr. Arjun Rao', specialty: 'Pediatrics', city: 'Hyderabad', state: 'Telangana', experience: '8 years experience', fee: '\u20B9500', availabilityLabel: 'Available Today', availabilityTime: '2:30 PM', image: 'photo-1622253692010-333f2da6031d', tone: 'mint', initials: 'AR' },
  { name: 'Dr. Sneha Kapoor', specialty: 'General Medicine', city: 'Mumbai', state: 'Maharashtra', experience: '11 years experience', fee: '\u20B9450', availabilityLabel: 'Next Available Tomorrow', availabilityTime: '11:15 AM', image: 'photo-1582750433449-648ed127bb54', tone: 'peach', initials: 'SK' },
]

const steps = [
  { number: '01', title: 'Find your doctor', text: 'Browse trusted specialists and choose the care that feels right for you.', icon: 'doctor' },
  { number: '02', title: 'Choose a time', text: 'Pick an appointment slot that fits your day and confirm your visit.', icon: 'calendar' },
  { number: '03', title: 'Track your queue', text: 'See your queue progress and know when it is time to head in.', icon: 'clock' },
]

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

function Header() {
  return <header className="site-header"><Brand /><nav className="main-nav" aria-label="Main navigation"><a className="active" href="#home">Home</a><a href="#doctors">Find Doctors</a><a href="#appointments">Appointments</a><a href="#contact">Contact</a></nav><a className="header-cta" href="#doctors">Find a doctor <Icon name="arrow" size={16} /></a></header>
}

function SearchBar({ query, onQueryChange, location, onLocationChange }) {
  return <form className="doctor-search" onSubmit={(event) => event.preventDefault()} role="search"><label className="search-input-wrap"><Icon name="search" size={20} /><span className="sr-only">Search doctors or specialties</span><input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Doctor name or specialty" /></label><span className="search-divider" /><label className="location-input-wrap"><Icon name="pin" size={19} /><span className="sr-only">City or state</span><input aria-label="City or state" value={location} onChange={(event) => onLocationChange(event.target.value)} placeholder="City or state in India" /></label><button className="search-submit" type="submit" aria-label="Search doctors"><Icon name="search" size={19} /><span>Search</span></button></form>
}

function DoctorCard({ doctor }) {
  const imageUrl = `https://images.unsplash.com/${doctor.image}?auto=format&fit=crop&w=560&q=82`
  return <article className="doctor-card"><div className={`doctor-photo ${doctor.tone}`}><img src={imageUrl} alt={`Fictional demo portrait for ${doctor.name}`} loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none' }} /><span className="doctor-fallback" aria-hidden="true">{doctor.initials}</span><span className="available-pill"><i /> {doctor.availabilityLabel}</span><button className="save-doctor" type="button" aria-label={`Save ${doctor.name}`}>♡</button></div><div className="doctor-card-body"><div className="doctor-name-row"><div><h3>{doctor.name}</h3><p className="specialty">{doctor.specialty}</p></div><span className="doctor-rating"><span>★</span> 4.9</span></div><p className="doctor-location"><Icon name="pin" size={14} /> {doctor.city}, {doctor.state}</p><p className="doctor-experience"><Icon name="doctor" size={16} /> {doctor.experience}</p><div className="doctor-meta"><div><span className="meta-label">Consultation</span><strong>{doctor.fee}</strong></div><div className="availability"><span className="meta-label">Availability</span><strong>{doctor.availabilityTime}</strong></div></div><button className="book-now" type="button">Book Now <Icon name="arrow" size={16} /></button></div></article>
}

function CalendarPreview() {
  const dates = [
    { day: 'MON', date: 18 }, { day: 'TUE', date: 19 }, { day: 'WED', date: 20 }, { day: 'THU', date: 21 }, { day: 'FRI', date: 22 }, { day: 'SAT', date: 23 }, { day: 'SUN', date: 24 },
  ]
  return <section className="appointments-section" id="appointments"><div className="appointments-copy"><div className="section-kicker">PLAN A VISIT</div><h2>Care that fits<br />your calendar.</h2><p>Choose a day that works for you. QueueLess helps make your next visit easier to plan.</p><button className="calendar-cta" type="button">Book Appointment <Icon name="arrow" size={17} /></button></div><div className="calendar-card"><div className="calendar-heading"><div><span className="calendar-overline">YOUR NEXT VISIT</span><h3>November 2025</h3></div><div className="calendar-arrows"><button type="button" aria-label="Previous week">‹</button><button type="button" aria-label="Next week">›</button></div></div><div className="calendar-days">{dates.map((item) => <div key={item.date} className={`calendar-day ${item.date === 20 ? 'selected' : ''}`}><span>{item.day}</span><strong>{item.date}</strong>{[18, 20, 22, 24].includes(item.date) && <i />}</div>)}</div><div className="calendar-appointment"><span className="appointment-icon"><Icon name="calendar" size={19} /></span><div><span className="appointment-label">UPCOMING APPOINTMENT</span><strong>Dr. Maya Patel <span>· Cardiology</span></strong><small>Wednesday, Nov 20 <i /> 10:30 AM</small></div><span className="confirmed-mark">✓</span></div></div></section>
}

function StepCard({ step }) {
  return <article className="step-card"><div className="step-card-top"><span className="step-icon"><Icon name={step.icon} size={22} /></span><span className="step-number">{step.number}</span></div><h3>{step.title}</h3><p>{step.text}</p></article>
}

function Footer() {
  return <footer className="site-footer" id="contact"><div className="footer-main"><div className="footer-brand"><Brand /><p>Better care starts with a better way to get there.</p></div><div className="footer-links"><div><strong>Explore</strong><a href="#home">Home</a><a href="#doctors">Find Doctors</a><a href="#appointments">Appointments</a></div><div><strong>Get in touch</strong><a href="mailto:hello@queueless.health">hello@queueless.health</a><span>Mon–Fri, 8 AM–6 PM</span></div></div><div className="footer-help"><span className="help-icon">?</span><span><strong>Need a hand?</strong><small>Our care team is here to help.</small></span><a href="mailto:hello@queueless.health" aria-label="Email QueueLess"><Icon name="arrow" size={17} /></a></div></div><div className="footer-bottom"><span>© 2025 QueueLess Health. All rights reserved.</span><span>Made for more human healthcare.</span></div></footer>
}

function App() {
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const normalizedQuery = query.trim().toLowerCase()
  const normalizedLocation = location.trim().toLowerCase()
  const visibleDoctors = doctors.filter((doctor) => `${doctor.name} ${doctor.specialty}`.toLowerCase().includes(normalizedQuery) && `${doctor.city} ${doctor.state}`.toLowerCase().includes(normalizedLocation))

  return <div className="page" id="home"><Header /><main><section className="hero"><div className="hero-copy"><div className="hero-kicker"><span className="hero-kicker-icon"><Icon name="doctor" size={15} /></span> HEALTHCARE, ON YOUR TIME</div><h1>Skip the Wait.<br />Book Your Doctor<br /><span>Appointment.</span></h1><p>Find trusted doctors, book a hospital appointment with ease, and keep track of your queue from wherever you are.</p><a className="button-primary" href="#doctors">Book Appointment <Icon name="arrow" size={18} /></a><div className="hero-proof"><span className="proof-avatars"><i>J</i><i>A</i><i>M</i></span><span><strong>A calmer way to get care</strong><small>Appointments made simple with QueueLess</small></span></div></div><div className="hero-visual"><div className="hero-backdrop" /><div className="hero-photo-frame"><img src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=1100&q=88" alt="Doctor in a bright, modern clinic" /><div className="hero-photo-overlay" /><div className="hero-note"><span className="hero-note-icon"><Icon name="clock" size={19} /></span><span><strong>Your time matters.</strong><small>Stay in the loop as your queue moves.</small></span></div></div><div className="hero-plus plus-one">+</div><div className="hero-plus plus-two">+</div><div className="hero-orbit" /></div></section>

    <section className="find-section" id="doctors"><div className="find-heading"><div><div className="section-kicker">THE RIGHT CARE, CLOSER</div><h2>Find a doctor who gets you.</h2></div><a className="text-link" href="#doctors">Explore all doctors <Icon name="arrow" size={16} /></a></div><SearchBar query={query} onQueryChange={setQuery} location={location} onLocationChange={setLocation} /><div className="doctor-section-heading"><div><h3>Available specialists</h3><small className="doctor-demo-note">Fictional demo profiles · India</small></div><span>{visibleDoctors.length} doctors <i /> Updated today</span></div><div className="doctor-grid">{visibleDoctors.length ? visibleDoctors.map((doctor) => <DoctorCard doctor={doctor} key={doctor.name} />) : <p className="empty-results">No doctors match that search. Try another name, specialty, city, or state.</p>}</div></section>

    <CalendarPreview />

    <section className="how-section" id="how-it-works"><div className="how-heading"><div className="section-kicker">A BETTER VISIT, STEP BY STEP</div><h2>Less waiting. More caring.</h2><p>Simple from the first search to the moment you see your doctor.</p></div><div className="steps-grid">{steps.map((step) => <StepCard step={step} key={step.number} />)}</div></section></main><Footer /></div>
}

export default App