import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { appointmentRequests } from '@/lib/db/schema'
import { getSmartMedIdentity, SmartMedBackendUnavailable } from '@/lib/smartmed-session'

export const runtime = 'nodejs'

const allowedStatuses = new Set(['pending', 'confirmed', 'completed', 'cancelled'])
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function errorResponse(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const origin = request.headers.get('origin')
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return errorResponse('This appointment update could not be verified.', 403)
      }
    } catch {
      return errorResponse('This appointment update could not be verified.', 403)
    }
  }

  if (request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase() !== 'application/json') {
    return errorResponse('Send the appointment status as JSON.', 415)
  }

  let identity
  try {
    identity = await getSmartMedIdentity()
  } catch (error) {
    if (error instanceof SmartMedBackendUnavailable) {
      return errorResponse('SmartMed could not verify your sign-in. Try again shortly.', 503)
    }
    throw error
  }

  if (!identity) return errorResponse('Sign in to update appointment requests.', 401)
  if (identity.role !== 'ADMIN') return errorResponse('Only administrators can update appointment requests.', 403)

  const { id } = await context.params
  if (!UUID_PATTERN.test(id)) return errorResponse('Appointment request not found.', 404)

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return errorResponse('Choose a valid appointment status.', 400)
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return errorResponse('Choose a valid appointment status.', 400)
  }
  const status = (payload as Record<string, unknown>).status
  if (typeof status !== 'string' || !allowedStatuses.has(status)) {
    return errorResponse('Choose a valid appointment status.', 400)
  }

  try {
    const [updated] = await db
      .update(appointmentRequests)
      .set({ status })
      .where(eq(appointmentRequests.id, id))
      .returning({ id: appointmentRequests.id, status: appointmentRequests.status })

    if (!updated) return errorResponse('Appointment request not found.', 404)
    return NextResponse.json({ id: updated.id, status: updated.status }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('[v0] Appointment status update failed:', error instanceof Error ? error.message : 'Unknown database error')
    return errorResponse('We could not update the appointment. Please try again.', 503)
  }
}
