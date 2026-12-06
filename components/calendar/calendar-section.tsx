'use client'

import { useMemo, useState } from 'react'
import useSWR from 'swr'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { apiRequest } from '@/lib/api-client'
import { APPOINTMENT_STATUS_LABELS, type Appointment } from '@/lib/appointments'
import { getMonthGrid, startOfMonth, toDateKey } from '@/lib/calendar'

type AppointmentsResponse = { appointments: Appointment[] }

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const LONG_DATE_FORMAT: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric' }

function groupActiveAppointmentsByDate(appointments: Appointment[]) {
  const groups = new Map<string, Appointment[]>()
  for (const appointment of appointments) {
    if (appointment.status === 'cancelled') continue
    const dayAppointments = groups.get(appointment.preferredDate) ?? []
    groups.set(appointment.preferredDate, [...dayAppointments, appointment])
  }
  return groups
}

export function CalendarSection() {
  const { data, error } = useSWR<AppointmentsResponse>('/api/appointments', apiRequest)
  const [today] = useState(() => new Date())
  const todayKey = toDateKey(today)
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(today))
  const [selectedKey, setSelectedKey] = useState(todayKey)

  const days = useMemo(() => getMonthGrid(visibleMonth), [visibleMonth])
  const appointmentsByDate = useMemo(
    () => groupActiveAppointmentsByDate(data?.appointments ?? []),
    [data],
  )
  const selectedAppointments = appointmentsByDate.get(selectedKey) ?? []
  const monthLabel = visibleMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const selectedLabel = new Date(`${selectedKey}T00:00:00`).toLocaleDateString('en-US', LONG_DATE_FORMAT)

  function showAdjacentMonth(offset: number) {
    setVisibleMonth((month) => new Date(month.getFullYear(), month.getMonth() + offset, 1))
  }

  function jumpToToday() {
    setVisibleMonth(startOfMonth(today))
    setSelectedKey(todayKey)
  }

  return (
    <div className="module-grid">
      <section className="panel" aria-labelledby="calendar-heading">
        <div className="panel-heading">
          <div>
            <div className="section-overline">YOUR SCHEDULE</div>
            <h2 className="module-title" id="calendar-heading">{monthLabel}</h2>
          </div>
          <div className="calendar-nav">
            <button type="button" className="calendar-nav-button" aria-label="Previous month" onClick={() => showAdjacentMonth(-1)}>
              <ChevronLeft size={16} />
            </button>
            <button type="button" className="calendar-today-button" onClick={jumpToToday}>Today</button>
            <button type="button" className="calendar-nav-button" aria-label="Next month" onClick={() => showAdjacentMonth(1)}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="calendar-weekdays" aria-hidden="true">
          {WEEKDAY_LABELS.map((label) => <span key={label}>{label}</span>)}
        </div>

        <div className="calendar-grid">
          {days.map((day) => {
            const count = appointmentsByDate.get(day.key)?.length ?? 0
            const isSelected = day.key === selectedKey
            const dayClasses = [
              'calendar-day',
              day.inMonth ? '' : 'calendar-day-outside',
              day.key === todayKey ? 'calendar-day-today' : '',
              isSelected ? 'calendar-day-selected' : '',
            ].filter(Boolean).join(' ')
            const countLabel = count > 0 ? `, ${count} appointment${count === 1 ? '' : 's'}` : ''

            return (
              <button
                key={day.key}
                type="button"
                className={dayClasses}
                aria-pressed={isSelected}
                aria-label={`${day.date.toLocaleDateString('en-US', LONG_DATE_FORMAT)}${countLabel}`}
                onClick={() => setSelectedKey(day.key)}
              >
                <span>{day.date.getDate()}</span>
                {count > 0 && <span className="calendar-dot" aria-hidden="true" />}
              </button>
            )
          })}
        </div>
      </section>

      <section className="panel" aria-labelledby="agenda-heading">
        <div className="section-overline">AGENDA</div>
        <h2 className="module-title" id="agenda-heading">{selectedLabel}</h2>

        {error ? (
          <p className="form-error" role="alert">We could not load your schedule. Please try again.</p>
        ) : !data ? (
          <p className="calendar-empty">Loading your schedule…</p>
        ) : selectedAppointments.length === 0 ? (
          <p className="calendar-empty">No appointments on this day.</p>
        ) : (
          <ul className="agenda-list">
            {selectedAppointments.map((appointment) => (
              <li className="agenda-item" key={appointment.id}>
                <span className="agenda-time">{appointment.preferredTime}</span>
                <div className="agenda-details">
                  <strong>{appointment.appointmentType}</strong>
                  <span>{appointment.provider}</span>
                </div>
                <span className="agenda-status">{APPOINTMENT_STATUS_LABELS[appointment.status]}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
