import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSmartMedIdentity } from '@/lib/smartmed-session'
import { appointmentRequests } from '@/lib/db/schema'

export const runtime = 'nodejs'

const appointmentTypes = new Set([
  'Annual wellness visit',
  'Follow-up consultation',
  'Medication review',
])

const preferredTimes = new Set(['9:00 AM', '10:30 AM', '1:30 PM', '3:00 PM'])
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^[+()0-9.\-\s]*$/

function readString(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return NextResponse.json({ message: 'This appointment request could not be verified.' }, { status: 403 })
      }
    } catch {
      return NextResponse.json({ message: 'This appointment request could not be verified.' }, { status: 403 })
    }
  }

  let payload: unknown

  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ message: 'Enter your details and try again.' }, { status: 400 })
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return NextResponse.json({ message: 'Enter your details and try again.' }, { status: 400 })
  }

  const body = payload as Record<string, unknown>
  const patientName = readString(body.patientName)
  const email = readString(body.email).toLowerCase()
  const phone = readString(body.phone)
  const appointmentType = readString(body.appointmentType)
  const preferredDate = readString(body.preferredDate)
  const preferredTime = readString(body.preferredTime)
  const reason = readString(body.reason)
  const selectedDate = new Date(`${preferredDate}T12:00:00.000Z`)
  const today = new Date().toISOString().slice(0, 10)
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(preferredDate)
    && !Number.isNaN(selectedDate.valueOf())
    && selectedDate.toISOString().slice(0, 10) === preferredDate
    && preferredDate >= today

  if (patientName.length < 1 || patientName.length > 120) {
    return NextResponse.json({ message: 'Enter a name of 120 characters or fewer.' }, { status: 400 })
  }
  if (email.length > 320 || !emailPattern.test(email)) {
    return NextResponse.json({ message: 'Enter a valid email address.' }, { status: 400 })
  }
  if (phone.length > 40 || (phone.length > 0 && !phonePattern.test(phone))) {
    return NextResponse.json({ message: 'Enter a valid phone number.' }, { status: 400 })
  }
  if (!appointmentTypes.has(appointmentType)) {
    return NextResponse.json({ message: 'Choose a valid visit type.' }, { status: 400 })
  }
  if (!validDate) {
    return NextResponse.json({ message: 'Choose today or a future date.' }, { status: 400 })
  }
  if (!preferredTimes.has(preferredTime)) {
    return NextResponse.json({ message: 'Choose one of the listed preferred times.' }, { status: 400 })
  }
  if (reason.length > 1000) {
    return NextResponse.json({ message: 'Keep your note under 1,000 characters.' }, { status: 400 })
  }

  const identity = await getSmartMedIdentity()

  if (!identity) {
    return NextResponse.json({ message: 'Sign in with your user account to request an appointment.' }, { status: 401 })
  }
  if (identity.role !== 'USER') {
    return NextResponse.json({ message: 'Only user accounts can request appointments.' }, { status: 403 })
  }

  try {
    const [savedRequest] = await db.insert(appointmentRequests).values({
      userId: identity.id,
      patientName,
      email,
      phone: phone || null,
      provider: 'Dr. Emily Chen',
      appointmentType,
      preferredDate,
      preferredTime,
      reason: reason || null,
    }).returning({ id: appointmentRequests.id })

    return NextResponse.json({ id: savedRequest.id, status: 'pending' }, { status: 201 })
  } catch (error) {
    console.error('[v0] Appointment request insert failed:', error instanceof Error ? error.message : 'Unknown database error')
    return NextResponse.json({ message: 'We could not save your request. Please try again.' }, { status: 503 })
  }
}
