'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { PrescriptionForm } from '@/components/prescriptions/prescription-form'
import { PrescriptionList } from '@/components/prescriptions/prescription-list'
import { apiRequest } from '@/lib/api-client'
import { formatIsoDate } from '@/lib/dates'
import type { Prescription, PrescriptionStatus } from '@/lib/prescriptions'

type PrescriptionsResponse = { prescriptions: Prescription[] }

type PrescriptionsSectionProps = {
  onNotice: (message: string) => void
}

export function PrescriptionsSection({ onNotice }: PrescriptionsSectionProps) {
  const { data, error, mutate } = useSWR<PrescriptionsResponse>('/api/prescriptions', apiRequest)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  async function setStatus(prescription: Prescription, status: PrescriptionStatus) {
    setUpdatingId(prescription.id)
    try {
      await apiRequest(`/api/prescriptions/${prescription.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      await mutate()
      onNotice(
        status === 'archived'
          ? `${prescription.medicineName} was archived.`
          : `${prescription.medicineName} was restored to your active list.`,
      )
    } catch (requestError) {
      onNotice(requestError instanceof Error ? requestError.message : 'We could not update that prescription.')
    } finally {
      setUpdatingId(null)
    }
  }

  function toggleArchive(prescription: Prescription) {
    const nextStatus: PrescriptionStatus = prescription.status === 'archived' ? 'active' : 'archived'
    return setStatus(prescription, nextStatus)
  }

  return (
    <div className="module-grid">
      <section className="panel" aria-labelledby="prescriptions-heading">
        <div className="section-overline">YOUR MEDICATIONS</div>
        <h2 className="module-title" id="prescriptions-heading">
          Your prescriptions
        </h2>
        <PrescriptionList
          prescriptions={data?.prescriptions}
          hasError={Boolean(error)}
          updatingId={updatingId}
          onToggleArchive={toggleArchive}
        />
      </section>
      <PrescriptionForm onCreated={() => mutate()} onNotice={onNotice} />
    </div>
  )
}
