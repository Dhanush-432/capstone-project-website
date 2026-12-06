import { NextResponse } from 'next/server'
import { z } from 'zod'
import { updateAppointmentSchema } from '@/lib/appointments'
import { cancelAppointment } from '@/lib/db/queries'
import { getGuestUserId } from '@/lib/guest-user'

type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: RouteContext) {
  const { id } = await params
  if (!z.uuid().safeParse(id).success) {
    return NextResponse.json({ error: 'Appointment not found.' }, { status: 404 })
  }

  const parsed = updateAppointmentSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'That change is not supported.' }, { status: 400 })
  }

  const userId = await getGuestUserId()
  const appointment = await cancelAppointment(userId, id)
  if (!appointment) {
    return NextResponse.json({ error: 'Appointment not found.' }, { status: 404 })
  }

  return NextResponse.json({ appointment })
}
