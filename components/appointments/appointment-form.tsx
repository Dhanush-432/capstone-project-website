'use client'

import { useState, type FormEvent } from 'react'
import {
  APPOINTMENT_PROVIDERS,
  APPOINTMENT_TIME_SLOTS,
  APPOINTMENT_TYPES,
  createAppointmentSchema,
} from '@/lib/appointments'
import { apiRequest } from '@/lib/api-client'
import { getLocalIsoDate } from '@/lib/dates'

type AppointmentFormProps = {
  onCreated: () => Promise<unknown>
  onNotice: (message: string) => void
}

export function AppointmentForm({ onCreated, onNotice }: AppointmentFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const parsed = createAppointmentSchema.safeParse(Object.fromEntries(new FormData(form)))

    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? 'Please check the appointment details.')
      return
    }
    if (parsed.data.preferredDate < getLocalIsoDate()) {
      setErrorMessage('Choose today or a future date.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage('')
    try {
      await apiRequest('/api/appointments', { method: 'POST', body: JSON.stringify(parsed.data) })
      form.reset()
      await onCreated()
      onNotice('Appointment request sent. The clinic will confirm it soon.')
    } catch (requestError) {
      setErrorMessage(requestError instanceof Error ? requestError.message : 'We could not send your request.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="panel form-panel" onSubmit={handleSubmit} aria-labelledby="appointment-form-heading">
      <div className="section-overline">REQUEST A VISIT</div>
      <h2 className="module-title" id="appointment-form-heading">
        Request an appointment
      </h2>

      <div className="form-grid">
        <label className="form-field">
          <span>Patient name</span>
          <input className="field-input" name="patientName" autoComplete="name" maxLength={80} required />
        </label>
        <label className="form-field">
          <span>Email</span>
          <input className="field-input" name="email" type="email" autoComplete="email" maxLength={120} required />
        </label>
        <label className="form-field">
          <span>Phone (optional)</span>
          <input className="field-input" name="phone" type="tel" autoComplete="tel" maxLength={30} />
        </label>
        <label className="form-field">
          <span>Provider</span>
          <select className="field-input" name="provider" defaultValue={APPOINTMENT_PROVIDERS[0]}>
            {APPOINTMENT_PROVIDERS.map((provider) => (
              <option key={provider} value={provider}>
                {provider}
              </option>
            ))}
          </select>
        </label>
        <label className="form-field">
          <span>Visit type</span>
          <select className="field-input" name="appointmentType" defaultValue={APPOINTMENT_TYPES[0]}>
            {APPOINTMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
        <label className="form-field">
          <span>Preferred time</span>
          <select className="field-input" name="preferredTime" defaultValue={APPOINTMENT_TIME_SLOTS[0]}>
            {APPOINTMENT_TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </label>
        <label className="form-field form-field-full">
          <span>Preferred date</span>
          <input className="field-input" name="preferredDate" type="date" required />
        </label>
        <label className="form-field form-field-full">
          <span>Reason for visit (optional)</span>
          <textarea className="field-input" name="reason" rows={3} maxLength={500} />
        </label>
      </div>

      {errorMessage && (
        <p className="form-error" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="form-actions">
        <button className="add-medicine" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Sending…' : 'Send request'}
        </button>
      </div>
    </form>
  )
}
