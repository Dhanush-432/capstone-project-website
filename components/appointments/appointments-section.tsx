'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { AppointmentForm } from '@/components/appointments/appointment-form'
import { AppointmentList } from '@/components/appointments/appointment-list'
import { apiRequest } from '@/lib/api-client'
import type { Appointment } from '@/lib/appointments'
import { formatIsoDate } from '@/lib/dates'

type AppointmentsResponse = { appointments: Appointment[] }

type AppointmentsSectionProps = {
  onNotice: (message: string) => void
}

export function AppointmentsSection({ onNotice }: AppointmentsSectionProps) {
  const { data, error, mutate } = useSWR<AppointmentsResponse>('/api/appointments', apiRequest)
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  async function cancelAppointment(appointment: Appointment) {
    setCancellingId(appointment.id)
    try {
      await apiRequest(`/api/appointments/${appointment.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'cancelled' }),
      })
      await mutate()
      onNotice(`${appointment.appointmentType} on ${formatIsoDate(appointment.preferredDate)} was cancelled.`)
    } catch (requestError) {
      onNotice(requestError instanceof Error ? requestError.message : 'We could not cancel that appointment.')
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <div className="module-grid">
      <section className="panel" aria-labelledby="appointments-heading">
        <div className="section-overline">YOUR VISITS</div>
        <h2 className="module-title" id="appointments-heading">
          Your appointments
        </h2>
        <AppointmentList
          appointments={data?.appointments}
          hasError={Boolean(error)}
          cancellingId={cancellingId}
          onCancel={cancelAppointment}
        />
      </section>
      <AppointmentForm onCreated={() => mutate()} onNotice={onNotice} />
    </div>
  )
}
