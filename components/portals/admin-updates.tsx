import { CalendarDays, Clock3, Inbox, ShieldCheck } from 'lucide-react'
import type { appointmentRequests } from '@/lib/db/schema'
import { AppointmentStatusControl } from '@/components/portals/appointment-status-control'
import { LogoutButton } from '@/components/portals/logout-button'

type AppointmentRequest = typeof appointmentRequests.$inferSelect

function formatDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function AdminUpdates({ requests }: { requests: AppointmentRequest[] }) {
  return (
    <main className="portal-page">
      <header className="portal-header">
        <a className="portal-brand" href="/" aria-label="SmartMed home">
          <span className="portal-brand-mark"><ShieldCheck size={19} /></span>
          <span>SmartMed <span>Admin</span></span>
        </a>
        <LogoutButton loginPath="/admin/login" />
      </header>
      <section className="portal-content" aria-labelledby="admin-title">
        <div className="portal-intro">
          <span className="portal-eyebrow">ADMINISTRATION · APPOINTMENTS</span>
          <h1 id="admin-title">Appointment requests</h1>
          <p>Review all patient-submitted requests and their latest status.</p>
        </div>
        <div className="portal-metric-row">
          <article className="portal-metric">
            <span className="portal-metric-icon"><CalendarDays size={18} /></span>
            <span><small>ALL REQUESTS</small><strong>{requests.length}</strong></span>
          </article>
          <article className="portal-metric">
            <span className="portal-metric-icon portal-metric-pending"><Clock3 size={18} /></span>
            <span><small>AWAITING REVIEW</small><strong>{requests.filter((request) => request.status.toLowerCase() === 'pending').length}</strong></span>
          </article>
        </div>
        <section className="portal-panel" aria-labelledby="requests-title">
          <div className="portal-panel-heading">
            <div><span className="portal-eyebrow">LATEST ACTIVITY</span><h2 id="requests-title">All appointment updates</h2></div>
            <span className="portal-total">{requests.length} total</span>
          </div>
          {requests.length ? (
            <div className="portal-table-wrap">
              <table className="portal-table">
                <thead><tr><th>Patient</th><th>Visit</th><th>Preferred time</th><th>Patient note</th><th>Status</th><th>Submitted</th></tr></thead>
                <tbody>{requests.map((request) => (
                  <tr key={request.id}>
                    <td><strong>{request.patientName}</strong><small>{request.email}{request.phone ? ` · ${request.phone}` : ''}</small></td>
                    <td><strong>{request.appointmentType}</strong><small>{request.provider}</small></td>
                    <td><strong>{formatDate(request.preferredDate)}</strong><small>{request.preferredTime}</small></td>
                    <td><small>{request.reason || 'No note provided'}</small></td>
                    <td><AppointmentStatusControl appointmentId={request.id} initialStatus={request.status} /></td>
                    <td><time dateTime={request.createdAt.toISOString()}>{request.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</time></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : (
            <div className="portal-empty"><Inbox size={22} /><strong>No appointment requests yet</strong><span>New patient requests will appear here.</span></div>
          )}
        </section>
        <p className="portal-privacy"><ShieldCheck size={14} /> Patient details are visible only to verified administrators.</p>
      </section>
    </main>
  )
}
