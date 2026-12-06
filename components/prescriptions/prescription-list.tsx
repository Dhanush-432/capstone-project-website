'use client'

import { useMemo, useState } from 'react'
import { CalendarDays, Pill } from 'lucide-react'
import {
  PRESCRIPTION_STATE_LABELS,
  getPrescriptionState,
  type Prescription,
  type PrescriptionState,
} from '@/lib/prescriptions'
import { formatIsoDate, getLocalIsoDate } from '@/lib/dates'

const FILTERS: { value: PrescriptionState; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'expired', label: 'Expired' },
  { value: 'archived', label: 'Archived' },
]

const EMPTY_MESSAGES: Record<PrescriptionState, string> = {
  active: 'No active prescriptions. Add one to keep track of refills and expiry dates.',
  expired: 'No expired prescriptions.',
  archived: 'Archived prescriptions will appear here.',
}

type PrescriptionListProps = {
  prescriptions: Prescription[] | undefined
  hasError: boolean
  updatingId: string | null
  onToggleArchive: (prescription: Prescription) => void
}

export function PrescriptionList({ prescriptions, hasError, updatingId, onToggleArchive }: PrescriptionListProps) {
  const [filter, setFilter] = useState<PrescriptionState>('active')
  const todayIso = getLocalIsoDate()

  const visiblePrescriptions = useMemo(
    () =>
      (prescriptions ?? []).filter((prescription) => getPrescriptionState(prescription, todayIso) === filter),
    [prescriptions, filter, todayIso],
  )

  let content: React.ReactNode
  if (hasError) {
    content = (
      <p className="empty-state" role="alert">
        We couldn&apos;t load your prescriptions. Refresh the page to try again.
      </p>
    )
  } else if (!prescriptions) {
    content = (
      <p className="empty-state" role="status">
        Loading your prescriptions…
      </p>
    )
  } else if (visiblePrescriptions.length === 0) {
    content = <p className="empty-state">{EMPTY_MESSAGES[filter]}</p>
  } else {
    content = (
      <ul className="record-list" aria-label={`${filter} prescriptions`}>
        {visiblePrescriptions.map((prescription) => {
          const state = getPrescriptionState(prescription, todayIso)
          const isUpdating = updatingId === prescription.id
          const actionLabel = prescription.status === 'archived' ? 'Restore' : 'Archive'
          return (
            <li className="record-row" key={prescription.id}>
              <span className="medicine-icon lavender" aria-hidden="true">
                <Pill size={16} />
              </span>
              <div className="record-main">
                <strong>{prescription.medicineName}</strong>
                <span>
                  {prescription.dosage} · {prescription.prescriber}
                </span>
                <span className="record-meta">
                  <CalendarDays size={13} aria-hidden="true" />
                  Issued {formatIsoDate(prescription.issuedDate)} ·{' '}
                  {prescription.expiryDate ? `Expires ${formatIsoDate(prescription.expiryDate)}` : 'No expiry date'}
                </span>
                <span>
                  {prescription.refillsRemaining} {prescription.refillsRemaining === 1 ? 'refill' : 'refills'} left
                  {prescription.instructions ? ` · ${prescription.instructions}` : ''}
                </span>
              </div>
              <div className="record-side">
                <span className={`status-badge status-${state}`}>{PRESCRIPTION_STATE_LABELS[state]}</span>
                <button
                  type="button"
                  className="ghost-button"
                  disabled={isUpdating}
                  onClick={() => onToggleArchive(prescription)}
                  aria-label={`${actionLabel} ${prescription.medicineName}`}
                >
                  {isUpdating ? 'Saving…' : actionLabel}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <>
      <div className="segmented" role="group" aria-label="Filter prescriptions">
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
