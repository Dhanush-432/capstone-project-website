import { NextResponse } from 'next/server'
import { createPrescriptionSchema } from '@/lib/prescriptions'
import { createPrescription, listPrescriptions } from '@/lib/db/queries'
import { getGuestUserId } from '@/lib/guest-user'

export async function GET() {
  const userId = await getGuestUserId()
  const prescriptions = await listPrescriptions(userId)
  return NextResponse.json({ prescriptions })
}

export async function POST(request: Request) {
  const parsed = createPrescriptionSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Please check the prescription details.' },
      { status: 400 },
    )
  }

  const userId = await getGuestUserId()
  const prescription = await createPrescription(userId, parsed.data)
  return NextResponse.json({ prescription }, { status: 201 })
}
