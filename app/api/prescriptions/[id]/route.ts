import { NextResponse } from 'next/server'
import { z } from 'zod'
import { setPrescriptionStatus } from '@/lib/db/queries'
import { getGuestUserId } from '@/lib/guest-user'
import { updatePrescriptionSchema } from '@/lib/prescriptions'

type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: RouteContext) {
  const { id } = await params
  if (!z.uuid().safeParse(id).success) {
    return NextResponse.json({ error: 'Prescription not found.' }, { status: 404 })
  }

  const parsed = updatePrescriptionSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'That status is not supported.' }, { status: 400 })
  }

  const userId = await getGuestUserId()
  const prescription = await setPrescriptionStatus(userId, id, parsed.data.status)
  if (!prescription) {
    return NextResponse.json({ error: 'Prescription not found.' }, { status: 404 })
  }

  return NextResponse.json({ prescription })
}
