'use client'

import { useMemo, useState } from 'react'
import { Clock3 } from 'lucide-react'
import { APPOINTMENT_STATUS_LABELS, type Appointment } from '@/lib/appointments'
import { formatIsoDate, getDateParts, getLocalIsoDate } from '@/lib/dates'

type AppointmentFilter = 'upcoming' | 'past' | 'cancelled'

const FILTERS: { value: AppointmentFilter; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
  { value: 'cancelled', label: 'Cancelled' },
]

const EMPTY_MESSAGES: Record<AppointmentFilter, string> = {
  upcoming: 'No upcoming appointments. Request one to get started.',
  past: 'No past appointments yet.',
  cancelled: 'No cancelled appointments.',
}

type AppointmentListProps = {
  appointments: Appointment[] | undefined
  hasError: boolean
  cancellingId: string | null
  onCancel: (appointment: Appointment) => void
}

function selectAppointments(appointments: Appointment[], filter: AppointmentFilter, todayIso: string) {
  const matching = appointments.filter((appointment) => {
    if (filter === 'cancelled') return appointment.status === 'cancelled'
    if (appointment.status === 'cancelled') return false
    return filter === 'upcoming'
      ? appointment.preferredDate >= todayIso
      : appointment.preferredDate < todayIso
  })

  return matching.sort((a, b) =>
    filter === 'past' ? b.preferredDate.localeCompare(a.preferredDate) : a.preferredDate.localeCompare(b.preferredDate),
  )
}

export function AppointmentList({ appointments, hasError, cancellingId, onCancel }: AppointmentListProps) {
  const [filter, setFilter] = useState<AppointmentFilter>('upcoming')
  const todayIso = getLocalIsoDate()

  const visibleAppointments = useMemo(
    () => (appointments ? selectAppointments(appointments, filter, todayIso) : []),
    [appointments, filter, todayIso],
  )

  let content: React.ReactNode
  if (hasError) {
    content = (
      <p className="empty-state" role="alert">
        We couldn&apos;t load your appointments. Refresh the page to try again.
      </p>
    )
  } else if (!appointments) {
    content = (
      <p className="empty-state" role="status">
        Loading your appointments…
      </p>
    )
  } else if (visibleAppointments.length === 0) {
    content = <p className="empty-state">{EMPTY_MESSAGES[filter]}</p>
  } else {
    content = (
      <ul className="record-list" aria-label={`${filter} appointments`}>
        {visibleAppointments.map((appointment) => {
          const dateParts = getDateParts(appointment.preferredDate)
          const isCancelling = cancellingId === appointment.id
          return (
            <li className="record-row" key={appointment.id}>
              <time className="appointment-date" dateTime={appointment.preferredDate}>
                <span>{dateParts.month}</span>
                <strong>{dateParts.day}</strong>
                <span>{dateParts.weekday}</span>
              </time>
              <div className="record-main">
                <strong>{appointment.appointmentType}</strong>
                <span>{appointment.provider}</span>
                <span className="record-meta">
                  <Clock3 size={13} aria-hidden="true" />
                  {appointment.preferredTime} · {formatIsoDate(appointment.preferredDate)}
                </span>
                {appointment.reason && <span className="record-note">{appointment.reason}</span>}
              </div>
              <div className="record-side">
                <span className={`status-badge status-${appointment.status}`}>
                  {APPOINTMENT_STATUS_LABELS[appointment.status]}
                </span>
                {filter === 'upcoming' && (
                  <button
                    type="button"
                    className="ghost-button ghost-button-danger"
                    disabled={isCancelling}
                    onClick={() => onCancel(appointment)}
                    aria-label={`Cancel ${appointment.appointmentType} on ${formatIsoDate(appointment.preferredDate)}`}
                  >
                    {isCancelling ? 'Cancelling…' : 'Cancel'}
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <>
      <div className="segmented" role="group" aria-label="Filter appointments">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
      {content}
    </>
  )
}
