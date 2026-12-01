import { CalendarDays, Check, Clock3, ShieldCheck, Stethoscope } from 'lucide-react'

type NextAppointment = {
  appointmentType: string
  provider: string
  preferredDate: string
  preferredTime: string
  status: string
}

type AppointmentsModuleProps = {
  onBookAppointment: () => void
  nextAppointment: NextAppointment | null
}

const requestSteps = [
  { title: 'Choose your visit', detail: 'Select a visit type and tell us how to reach you.' },
  { title: 'Pick a preferred time', detail: 'Share a date and time that works for you.' },
  { title: 'Wait for confirmation', detail: 'The clinic will confirm availability before your visit.' },
]

export function AppointmentsModule({ onBookAppointment, nextAppointment }: AppointmentsModuleProps) {
  const appointmentDate = nextAppointment ? new Date(`${nextAppointment.preferredDate}T12:00:00`) : null
  const dateParts = appointmentDate
    ? {
        month: appointmentDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
        day: appointmentDate.getDate(),
        weekday: appointmentDate.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
      }
    : null

  return (
    <section className="appointments-module" aria-labelledby="appointments-module-title">
      <div className="panel appointments-hero">
        <div className="appointments-hero-copy">
          <div className="section-overline">A LITTLE TIME FOR YOUR HEALTH</div>
          <h2 id="appointments-module-title">Let&apos;s plan your next visit.</h2>
          <p>Request an appointment with your care team. Your selected time is a preference until the clinic confirms it.</p>
          <button className="add-medicine" onClick={onBookAppointment}><CalendarDays size={16} /> Book appointment</button>
          <p className="appointment-privacy-note"><ShieldCheck size={14} /> Your request is sent securely and saved as pending.</p>
        </div>
        <div className="appointments-provider-card">
          <span className="appointments-provider-icon"><Stethoscope size={21} /></span>
          <span className="appointments-provider-copy">
            <small>YOUR CARE TEAM</small>
            <strong>Dr. Emily Chen</strong>
            <span>Northside Family Clinic</span>
            <span className="provider-availability"><Check size={12} /> Appointment requests open</span>
          </span>
        </div>
      </div>
      <section className="panel appointments-upcoming" aria-labelledby="upcoming-appointment-title">
        <div className="panel-heading">
          <div>
            <div className="section-overline">YOUR SCHEDULE</div>
            <h2 id="upcoming-appointment-title">Upcoming appointment</h2>
          </div>
          {nextAppointment && <span className={nextAppointment.status === 'confirmed' ? 'confirmed' : 'portal-status portal-status-pending'}>
            {nextAppointment.status === 'confirmed' && <Check size={12} />}
            {nextAppointment.status === 'confirmed' ? 'Confirmed' : 'Pending review'}
          </span>}
        </div>
        <div className="appointment-card">
          {nextAppointment && dateParts ? <>
            <div className="appointment-date"><span>{dateParts.month}</span><strong>{dateParts.day}</strong><span>{dateParts.weekday}</span></div>
            <div className="appointment-details">
              <strong>{nextAppointment.appointmentType}</strong>
              <span>{nextAppointment.provider}</span>
              <span className="appointment-location"><Stethoscope size={13} /> Northside Family Clinic</span>
            </div>
          </> : <div className="appointment-details">
            <strong>No upcoming appointment</strong>
            <span>Your submitted requests will appear here.</span>
          </div>}
        </div>
        {nextAppointment && <div className="appointment-meta">
          <span><Clock3 size={14} /> {nextAppointment.preferredTime}</span>
          <span>{nextAppointment.status === 'confirmed' ? 'Appointment confirmed' : 'Waiting for clinic confirmation'}</span>
        </div>}
      </section>
      <section className="panel appointments-steps" aria-labelledby="appointment-steps-title">
        <div className="appointments-steps-heading">
          <div className="section-overline">SIMPLE AND CLEAR</div>
          <h2 id="appointment-steps-title">How it works</h2>
        </div>
        <ol>
          {requestSteps.map((step, index) => (
            <li className="appointment-step" key={step.title}>
              <span className="appointment-step-number" aria-hidden="true">0{index + 1}</span>
              <span className="appointment-step-copy"><strong>{step.title}</strong><span>{step.detail}</span></span>
            </li>
          ))}
        </ol>
        <div className="appointment-time-note"><Clock3 size={14} /> The clinic must review your request and confirm availability before your visit.</div>
      </section>
    </section>
  )
}
