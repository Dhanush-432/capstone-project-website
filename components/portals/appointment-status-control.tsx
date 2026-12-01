'use client'

import { useState } from 'react'

const appointmentStatuses = ['pending', 'confirmed', 'completed', 'cancelled'] as const

type AppointmentStatus = (typeof appointmentStatuses)[number]

function normalizeStatus(status: string): AppointmentStatus {
  return appointmentStatuses.includes(status as AppointmentStatus)
    ? (status as AppointmentStatus)
    : 'pending'
}

export function AppointmentStatusControl({
  appointmentId,
  initialStatus,
}: {
  appointmentId: string
  initialStatus: string
}) {
  const [status, setStatus] = useState(() => normalizeStatus(initialStatus.toLowerCase()))
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function updateStatus(nextStatus: AppointmentStatus) {
    if (nextStatus === status) return

    setError('')
    setNotice('')
    setIsSaving(true)
    try {
      const response = await fetch(`/api/admin/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      })
      const result = (await response.json().catch(() => ({}))) as { error?: string; status?: string }
      if (!response.ok || result.status !== nextStatus) {
        setError(result.error ?? 'Could not update this appointment. Try again.')
        return
      }
      setStatus(nextStatus)
      setNotice('Status saved')
    } catch {
      setError('Could not reach SmartMed. Try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="appointment-status-editor">
      <label className="sr-only" htmlFor={`appointment-status-${appointmentId}`}>Appointment status</label>
      <select
        id={`appointment-status-${appointmentId}`}
        className={`portal-status portal-status-${status}`}
        value={status}
        disabled={isSaving}
        onChange={(event) => void updateStatus(event.target.value as AppointmentStatus)}
      >
        {appointmentStatuses.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
      <span className="sr-only" aria-live="polite">{isSaving ? 'Saving appointment status' : notice || error}</span>
      {error && <span className="appointment-status-error" role="alert">{error}</span>}
      {notice && !error && <span className="appointment-status-saved" aria-hidden="true">{notice}</span>}
    </div>
  )
}
