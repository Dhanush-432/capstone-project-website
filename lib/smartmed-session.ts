import { cookies } from 'next/headers'
import { resolveSpringApiBaseUrl } from '@/lib/spring-api-url'

const SESSION_COOKIE = 'smartmed_access_token'
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type SmartMedIdentity = {
  id: string
  email: string
  name: string
  role: 'USER' | 'ADMIN'
}

export class SmartMedBackendUnavailable extends Error {
  constructor() {
    super('SmartMed could not verify this session.')
    this.name = 'SmartMedBackendUnavailable'
  }
}

export async function getSmartMedIdentity(): Promise<SmartMedIdentity | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return null

  const configuredUrl = process.env.SPRING_API_BASE_URL
  if (!configuredUrl) throw new SmartMedBackendUnavailable()

  let profileUrl: URL
  try {
    const apiBase = resolveSpringApiBaseUrl(configuredUrl)
    const hostname = apiBase.hostname.replace(/^\[|\]$/g, '')
    const isLoopback = ['localhost', '127.0.0.1', '::1'].includes(hostname)
    if (
      apiBase.username ||
      apiBase.password ||
      (apiBase.protocol !== 'https:' && !(apiBase.protocol === 'http:' && isLoopback))
    ) {
      throw new SmartMedBackendUnavailable()
    }
    profileUrl = new URL('/api/auth/me', apiBase)
  } catch (error) {
    if (error instanceof SmartMedBackendUnavailable) throw error
    throw new SmartMedBackendUnavailable()
  }

  let response: Response
  try {
    response = await fetch(profileUrl, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(8_000),
    })
  } catch {
    throw new SmartMedBackendUnavailable()
  }

  if (response.status === 401 || response.status === 403) return null
  if (!response.ok) throw new SmartMedBackendUnavailable()

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new SmartMedBackendUnavailable()
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new SmartMedBackendUnavailable()
  }

  const user = (payload as { user?: unknown }).user
  if (!user || typeof user !== 'object' || Array.isArray(user)) {
    throw new SmartMedBackendUnavailable()
  }

  const { id, email, name, role } = user as Record<string, unknown>
  if (
    typeof id !== 'string' ||
    id.trim().length === 0 ||
    id.length > 200 ||
    typeof email !== 'string' ||
    !EMAIL_PATTERN.test(email.trim()) ||
    (role !== 'USER' && role !== 'ADMIN')
  ) {
    throw new SmartMedBackendUnavailable()
  }

  return {
    id: id.trim(),
    email: email.trim().toLowerCase(),
    name: typeof name === 'string' && name.trim() ? name.trim() : email.trim(),
    role,
  }
}
