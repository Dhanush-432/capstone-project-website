import { NextResponse } from 'next/server'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { error: message },
    { status, headers: { 'Cache-Control': 'no-store' } },
  )
}

export async function POST(request: Request) {
  const requestUrl = new URL(request.url)
  const origin = request.headers.get('origin')
  const fetchSite = request.headers.get('sec-fetch-site')

  if (origin) {
    try {
      if (new URL(origin).origin !== requestUrl.origin) {
        return errorResponse('This account request could not be verified.', 403)
      }
    } catch {
      return errorResponse('This account request could not be verified.', 403)
    }
  }

  if (fetchSite === 'cross-site') {
    return errorResponse('This account request could not be verified.', 403)
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return errorResponse('Enter your name, a valid email address, and a password.', 400)
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return errorResponse('Enter your name, a valid email address, and a password.', 400)
  }

  const { name, email, password } = body as Record<string, unknown>
  if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
    return errorResponse('Enter your name, a valid email address, and a password.', 400)
  }

  const normalizedName = name.trim()
  const normalizedEmail = email.trim()
  if (
    normalizedName.length === 0 ||
    normalizedName.length > 100 ||
    normalizedEmail.length > 254 ||
    !EMAIL_PATTERN.test(normalizedEmail) ||
    password.length < 8 ||
    password.length > 1024
  ) {
    return errorResponse('Enter a name, a valid email address, and a password of at least 8 characters.', 400)
  }

  const apiBaseUrl = process.env.SPRING_API_BASE_URL
  if (!apiBaseUrl) {
    return errorResponse('SmartMed account creation is not configured yet. Please try again later.', 503)
  }

  let registrationUrl: URL
  try {
    const apiBase = new URL(apiBaseUrl)
    const hostname = apiBase.hostname.replace(/^\[|\]$/g, '')
    const isLoopback = ['localhost', '127.0.0.1', '::1'].includes(hostname)
    if (
      apiBase.username ||
      apiBase.password ||
      (apiBase.protocol !== 'https:' && !(apiBase.protocol === 'http:' && isLoopback))
    ) {
      return errorResponse('SmartMed account creation is not configured securely.', 503)
    }
    registrationUrl = new URL('/api/auth/register', apiBase)
  } catch {
    return errorResponse('SmartMed account creation is not configured correctly.', 503)
  }

  let upstream: Response
  try {
    upstream = await fetch(registrationUrl, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: normalizedName, email: normalizedEmail, password }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    })
  } catch {
    return errorResponse('We could not reach SmartMed. Please try again shortly.', 502)
  }

  if (upstream.status === 409) {
    return errorResponse('An account with this email already exists. Try signing in instead.', 409)
  }

  if (upstream.status === 400 || upstream.status === 422) {
    return errorResponse('Please check your details and try again.', 400)
  }

  if (upstream.status === 404) {
    return errorResponse('Account creation is not available on the connected SmartMed API yet.', 503)
  }

  if (!upstream.ok) {
    return errorResponse('SmartMed could not create your account. Please try again shortly.', 502)
  }

  return NextResponse.json(
    { created: true },
    { status: 201, headers: { 'Cache-Control': 'no-store' } },
  )
}
