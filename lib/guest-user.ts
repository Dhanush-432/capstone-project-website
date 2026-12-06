import { randomUUID } from 'node:crypto'
import { cookies } from 'next/headers'

const GUEST_COOKIE_NAME = 'smartmed_guest'
const GUEST_ID_PATTERN = /^guest:[0-9a-f-]{36}$/i
const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365

// SameSite=None + Secure is required because the v0 preview renders the app in a cross-site iframe;
// a Lax cookie would be dropped there and every request would look like a new visitor.
export async function getGuestUserId(): Promise<string> {
  const cookieStore = await cookies()
  const existingId = cookieStore.get(GUEST_COOKIE_NAME)?.value
  if (existingId && GUEST_ID_PATTERN.test(existingId)) return existingId

  const guestId = `guest:${randomUUID()}`
  cookieStore.set(GUEST_COOKIE_NAME, guestId, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    path: '/',
    maxAge: ONE_YEAR_IN_SECONDS,
  })
  return guestId
}
