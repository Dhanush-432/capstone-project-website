import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { medicines } from '@/lib/db/schema'
import { getSmartMedIdentity } from '@/lib/smartmed-session'

export const runtime = 'nodejs'

const validForms = new Set(['Tablet', 'Capsule', 'Liquid', 'Softgel', 'Inhaler', 'Other'])
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/

function errorResponse(message: string, status: number) {
  return NextResponse.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return errorResponse('This medicine update could not be verified.', 403)
      }
    } catch {
      return errorResponse('This medicine update could not be verified.', 403)
    }
  }

  const identity = await getSmartMedIdentity()
  if (!identity) return errorResponse('Sign in to add a medicine.', 401)
  if (identity.role !== 'USER') return errorResponse('Only user accounts can manage medicines.', 403)

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return errorResponse('Enter valid medicine details.', 400)
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return errorResponse('Enter valid medicine details.', 400)
  }

  const body = payload as Record<string, unknown>
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const strength = typeof body.strength === 'string' ? body.strength.trim() : ''
  const form = typeof body.form === 'string' ? body.form : ''
  const frequency = body.frequency
  const stock = body.stock
  const times = body.times

  if (!name || name.length > 80 || !strength || strength.length > 40) {
    return errorResponse('Enter a medicine name and strength within the listed limits.', 400)
  }
  if (!validForms.has(form)) return errorResponse('Choose a valid medicine form.', 400)
  if (!Number.isInteger(frequency) || ![1, 2, 3].includes(frequency as number)) {
    return errorResponse('Choose a frequency of one to three times per day.', 400)
  }
  if (!Number.isInteger(stock) || (stock as number) < 0 || (stock as number) > 10000) {
    return errorResponse('Enter a valid stock quantity.', 400)
  }
  if (!Array.isArray(times) || times.length !== frequency || !times.every((time) => typeof time === 'string' && timePattern.test(time))) {
    return errorResponse('Add a valid scheduled time for each daily dose.', 400)
  }

  try {
    const [saved] = await db.insert(medicines).values({
      userId: identity.id,
      name,
      strength,
      form,
      frequency: frequency as number,
      stock: stock as number,
      times: times as string[],
    }).returning({
      id: medicines.id,
      name: medicines.name,
      strength: medicines.strength,
      form: medicines.form,
      frequency: medicines.frequency,
      stock: medicines.stock,
      times: medicines.times,
    })

    return NextResponse.json(saved, { status: 201, headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('[v0] Medicine insert failed:', error instanceof Error ? error.message : 'Unknown database error')
    return errorResponse('We could not save this medicine. Please try again.', 503)
  }
}
