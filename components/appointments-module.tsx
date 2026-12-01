import { CalendarDays, Check, Clock3, ShieldCheck, Stethoscope } from 'lucide-react'

type AppointmentsModuleProps = {
  onBookAppointment: () => void
}

const requestSteps = [
  { title: 'Choose your visit', detail: 'Select a visit type and tell us how to reach you.' },
  { title: 'Pick a preferred time', detail: 'Share a date and time that works for you.' },
  { title: 'Wait for confirmation', detail: 'The clinic will confirm availability before your visit.' },
]

export function AppointmentsModule({ onBookAppointment }: AppointmentsModuleProps) {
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
