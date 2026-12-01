import { CalendarDays, Clock3, HeartPulse, ShieldCheck } from 'lucide-react'
import type { appointmentRequests } from '@/lib/db/schema'
import { LogoutButton } from '@/components/portals/logout-button'

type AppointmentRequest = typeof appointmentRequests.$inferSelect

function formatDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function UserUpdates({ name, requests }: { name: string; requests: AppointmentRequest[] }) {
  return (
    <main className="portal-page">
      <header className="portal-header">
        <a className="portal-brand" href="/" aria-label="SmartMed home">
          <span className="portal-brand-mark"><HeartPulse size={19} /></span>
          <span>SmartMed <span>My health</span></span>
        </a>
        <LogoutButton loginPath="/login" />
      </header>
      <section className="portal-content" aria-labelledby="user-title">
        <div className="portal-intro">
          <span className="portal-eyebrow">YOUR PERSONAL HEALTH SPACE</span>
          <h1 id="user-title">Welcome, {name}</h1>
          <p>Track appointment requests and see their latest updates.</p>
        </div>
        <section className="portal-panel" aria-labelledby="my-requests-title">
          <div className="portal-panel-heading">
            <div><span className="portal-eyebrow">YOUR ACTIVITY</span><h2 id="my-requests-title">My appointment requests</h2></div>
            <span className="portal-total">{requests.length} total</span>
          </div>
          {requests.length ? (
            <div className="portal-request-list">
              {requests.map((request) => (
                <article className="portal-request-card" key={request.id}>
                  <span className="portal-request-icon"><CalendarDays size={18} /></span>
                  <div className="portal-request-main">
                    <strong>{request.appointmentType}</strong>
                    <span>{request.provider}</span>
                    <small><Clock3 size={13} /> Preferred: {formatDate(request.preferredDate)} at {request.preferredTime}</small>
                  </div>
                  <span className={`portal-status portal-status-${request.status.toLowerCase()}`}>{request.status}</span>
                </article>
              ))}
            </div>
          ) : (
            <div className="portal-empty"><CalendarDays size={22} /><strong>No requests yet</strong><span>When you request a visit, its status will show here.</span></div>
          )}
        </section>
        <p className="portal-privacy"><ShieldCheck size={14} /> Your requests are private to your account.</p>
      </section>
    </main>
  )
}
