import { NextResponse } from 'next/server'
import { createAppointmentSchema } from '@/lib/appointments'
import { createAppointment, listAppointments } from '@/lib/db/queries'
import { getGuestUserId } from '@/lib/guest-user'

export async function GET() {
  const userId = await getGuestUserId()
  const appointments = await listAppointments(userId)
  return NextResponse.json({ appointments })
}

export async function POST(request: Request) {
  const parsed = createAppointmentSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Please check the appointment details.' },
      { status: 400 },
    )
  }

  const userId = await getGuestUserId()
  const appointment = await createAppointment(userId, parsed.data)
  return NextResponse.json({ appointment }, { status: 201 })
}
