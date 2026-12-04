'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Clock3, ShieldCheck, X } from 'lucide-react'

type BookingStatus = 'idle' | 'submitting' | 'success' | 'error'

type BookAppointmentDialogProps = {
  open: boolean
  onClose: () => void
}

export function BookAppointmentDialog({ open, onClose }: BookAppointmentDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const router = useRouter()
  const [status, setStatus] = useState<BookingStatus>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [submittedEmail, setSubmittedEmail] = useState('')
  const [requiresSignIn, setRequiresSignIn] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const closeDialog = () => {
    setStatus('idle')
    setErrorMessage('')
    setSubmittedEmail('')
    setRequiresSignIn(false)
    onClose()
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus('submitting')
    setErrorMessage('')

    const form = event.currentTarget
    const values = new FormData(form)
    const email = String(values.get('email') ?? '').trim()

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(values.entries())),
      })
      const result = await response.json()

      if (!response.ok) {
        setStatus('error')
        setRequiresSignIn(response.status === 401)
        setErrorMessage(typeof result.message === 'string' ? result.message : 'We could not send your request. Please try again.')
        return
      }

      setSubmittedEmail(email)
      setStatus('success')
      form.reset()
      router.refresh()
    } catch {
      setStatus('error')
      setErrorMessage('We could not send your request. Check your connection and try again.')
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="medicine-dialog appointment-dialog"
      aria-labelledby="appointment-dialog-title"
      onCancel={(event) => { event.preventDefault(); closeDialog() }}
      onClick={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect()
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDialog()
      }}
    >
      {status === 'success' ? (
        <div className="appointment-success" role="status" aria-live="polite">
          <span className="appointment-success-icon"><Check size={22} /></span>
          <div className="section-overline">REQUEST RECEIVED</div>
          <h2 id="appointment-dialog-title">Your request is in.</h2>
          <p>Your request is saved for review. The clinic must contact you to confirm the date and time.</p>
          <p className="appointment-pending-note">This is a request only. Your appointment is not confirmed until the clinic contacts you at <strong>{submittedEmail}</strong>.</p>
          <button type="button" className="add-medicine" onClick={closeDialog}>Done</button>
        </div>
      ) : (
        <>
          <div className="dialog-heading">
            <div>
              <div className="section-overline">NORTHSIDE FAMILY CLINIC</div>
              <h2 id="appointment-dialog-title">Request an appointment</h2>
              <p>Choose a visit and a preferred time. The clinic will confirm availability.</p>
            </div>
            <button type="button" className="dialog-close" aria-label="Close appointment request" onClick={closeDialog}><X size={18} /></button>
          </div>
          <form className="medicine-form" onSubmit={handleSubmit}>
            <label className="medicine-field">
              <span>Visit type <i>*</i></span>
              <select name="appointmentType" defaultValue="Annual wellness visit" required>
                <option>Annual wellness visit</option>
                <option>Follow-up consultation</option>
                <option>Medication review</option>
              </select>
            </label>
            <div className="medicine-form-row">
              <label className="medicine-field">
                <span>Your name <i>*</i></span>
                <input name="patientName" autoComplete="name" maxLength={120} required placeholder="Full name" />
              </label>
              <label className="medicine-field">
                <span>Email address <i>*</i></span>
                <input name="email" type="email" autoComplete="email" maxLength={320} required placeholder="you@example.com" />
              </label>
            </div>
            <div className="medicine-form-row">
              <label className="medicine-field">
                <span>Phone number <small>(optional)</small></span>
                <input name="phone" type="tel" autoComplete="tel" maxLength={40} placeholder="(555) 555-0123" />
              </label>
              <label className="medicine-field">
                <span>Preferred date <i>*</i></span>
                <input name="preferredDate" type="date" required />
              </label>
            </div>
            <label className="medicine-field">
              <span>Preferred time <i>*</i></span>
              <select name="preferredTime" defaultValue="" required>
                <option value="" disabled>Select a preferred time</option>
                <option>9:00 AM</option>
                <option>10:30 AM</option>
                <option>1:30 PM</option>
                <option>3:00 PM</option>
              </select>
            </label>
            <label className="medicine-field">
              <span>What would you like help with? <small>(optional)</small></span>
              <textarea name="reason" maxLength={1000} rows={3} placeholder="Share a brief note for the care team" />
              <small className="appointment-field-note">Avoid sharing urgent or detailed medical information here.</small>
            </label>
            {status === 'error' && (
              <div className="appointment-form-error" role="alert">
                <p>{errorMessage}</p>
                {requiresSignIn && <a href="/login">Sign in to continue</a>}
              </div>
            )}
            <p className="medicine-form-hint"><ShieldCheck size={15} /> Your preferred time remains pending until the clinic confirms availability.</p>
            <div className="medicine-form-actions">
              <button type="button" className="cancel-button" onClick={closeDialog}>Cancel</button>
              <button type="submit" className="add-medicine" disabled={status === 'submitting'}>
                <Clock3 size={15} /> {status === 'submitting' ? 'Sending request…' : 'Send request'}
              </button>
            </div>
          </form>
        </>
      )}
    </dialog>
  )
}
