import { and, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { doseLogs, medicines } from '@/lib/db/schema'
import { getSmartMedIdentity } from '@/lib/smartmed-session'

export const runtime = 'nodejs'

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/
const statuses = new Set(['taken', 'missed'])

function errorResponse(message: string, status: number) {
  return NextResponse.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return errorResponse('This dose update could not be verified.', 403)
      }
    } catch {
      return errorResponse('This dose update could not be verified.', 403)
    }
  }

  const identity = await getSmartMedIdentity()
  if (!identity) return errorResponse('Sign in to update your dose schedule.', 401)
  if (identity.role !== 'USER') return errorResponse('Only user accounts can update doses.', 403)

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return errorResponse('Choose a valid dose status.', 400)
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return errorResponse('Choose a valid dose status.', 400)
  }

  const body = payload as Record<string, unknown>
  const medicineId = typeof body.medicineId === 'string' ? body.medicineId : ''
  const scheduledDate = typeof body.scheduledDate === 'string' ? body.scheduledDate : ''
  const scheduledTime = typeof body.scheduledTime === 'string' ? body.scheduledTime : ''
  const status = typeof body.status === 'string' ? body.status : ''
  const today = new Date().toISOString().slice(0, 10)

  if (!uuidPattern.test(medicineId) || scheduledDate !== today || !timePattern.test(scheduledTime) || !statuses.has(status)) {
    return errorResponse('Choose a valid dose status for today.', 400)
  }

  try {
    const [medicine] = await db.select({ id: medicines.id, times: medicines.times })
      .from(medicines)
      .where(and(eq(medicines.id, medicineId), eq(medicines.userId, identity.id)))
      .limit(1)
    if (!medicine || !medicine.times.includes(scheduledTime)) return errorResponse('Dose not found.', 404)

    await db.insert(doseLogs).values({
      userId: identity.id,
      medicineId,
      scheduledDate,
      scheduledTime,
      status,
    }).onConflictDoUpdate({
      target: [doseLogs.userId, doseLogs.medicineId, doseLogs.scheduledDate, doseLogs.scheduledTime],
      set: { status, recordedAt: new Date() },
    })

    return NextResponse.json({ status }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('[v0] Dose log update failed:', error instanceof Error ? error.message : 'Unknown database error')
    return errorResponse('We could not save this dose update. Please try again.', 503)
  }
}
