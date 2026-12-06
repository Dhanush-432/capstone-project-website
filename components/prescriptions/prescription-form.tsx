'use client'

import { useState, type FormEvent } from 'react'
import { apiRequest } from '@/lib/api-client'
import { createPrescriptionSchema } from '@/lib/prescriptions'

type PrescriptionFormProps = {
  onCreated: () => Promise<unknown>
  onNotice: (message: string) => void
}

export function PrescriptionForm({ onCreated, onNotice }: PrescriptionFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const parsed = createPrescriptionSchema.safeParse(Object.fromEntries(new FormData(form)))

    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? 'Please check the prescription details.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage('')
    try {
      await apiRequest('/api/prescriptions', { method: 'POST', body: JSON.stringify(parsed.data) })
      form.reset()
      await onCreated()
      onNotice(`${parsed.data.medicineName} was added to your prescriptions.`)
    } catch (requestError) {
      setErrorMessage(requestError instanceof Error ? requestError.message : 'We could not save that prescription.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="panel form-panel" onSubmit={handleSubmit} aria-labelledby="prescription-form-heading">
      <div className="section-overline">ADD A PRESCRIPTION</div>
      <h2 className="module-title" id="prescription-form-heading">
        Add a prescription
      </h2>

      <div className="form-grid">
        <label className="form-field">
          <span>Medicine name</span>
          <input className="field-input" name="medicineName" maxLength={100} required />
        </label>
        <label className="form-field">
          <span>Dosage</span>
          <input className="field-input" name="dosage" placeholder="e.g. 10 mg, 1 tablet" maxLength={100} required />
        </label>
        <label className="form-field">
          <span>Prescribed by</span>
          <input className="field-input" name="prescriber" maxLength={100} required />
        </label>
        <label className="form-field">
          <span>Refills remaining</span>
          <input className="field-input" name="refillsRemaining" type="number" min={0} max={99} defaultValue={0} required />
        </label>
        <label className="form-field">
          <span>Issued on</span>
          <input className="field-input" name="issuedDate" type="date" required />
        </label>
        <label className="form-field">
          <span>Expires on (optional)</span>
          <input className="field-input" name="expiryDate" type="date" />
        </label>
        <label className="form-field form-field-full">
          <span>Instructions (optional)</span>
          <input className="field-input" name="instructions" placeholder="e.g. Take once daily with food" maxLength={300} />
        </label>
        <label className="form-field form-field-full">
          <span>Notes (optional)</span>
          <textarea className="field-input" name="notes" rows={3} maxLength={500} />
        </label>
      </div>

      {errorMessage && (
        <p className="form-error" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="form-actions">
        <button className="add-medicine" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save prescription'}
        </button>
      </div>
    </form>
  )
}
