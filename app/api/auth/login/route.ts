import { NextResponse } from 'next/server'

const SESSION_COOKIE = 'smartmed_access_token'
const MAX_TOKEN_LENGTH = 3500
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type LoginResult = {
  token?: unknown
  user?: {
    role?: unknown
  }
}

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
        return errorResponse('This sign-in request could not be verified.', 403)
      }
    } catch {
      return errorResponse('This sign-in request could not be verified.', 403)
    }
  }

  if (fetchSite === 'cross-site') {
    return errorResponse('This sign-in request could not be verified.', 403)
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return errorResponse('Enter a valid email address and password.', 400)
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return errorResponse('Enter a valid email address and password.', 400)
  }

  const { email, password, role } = body as Record<string, unknown>
  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    (role !== 'ADMIN' && role !== 'USER')
  ) {
    return errorResponse('Enter a valid email address and password.', 400)
  }

  const normalizedEmail = email.trim()
  if (
    normalizedEmail.length > 254 ||
    !EMAIL_PATTERN.test(normalizedEmail) ||
    password.length === 0 ||
    password.length > 1024
  ) {
    return errorResponse('Enter a valid email address and password.', 400)
  }

  const apiBaseUrl = process.env.SPRING_API_BASE_URL
  if (!apiBaseUrl) {
    return errorResponse('SmartMed sign-in is not configured yet. Please try again later.', 503)
  }

  let loginUrl: URL
  try {
    const apiBase = new URL(apiBaseUrl)
    const hostname = apiBase.hostname.replace(/^\[|\]$/g, '')
    const isLoopback = ['localhost', '127.0.0.1', '::1'].includes(hostname)
    if (
      apiBase.username ||
      apiBase.password ||
      (apiBase.protocol !== 'https:' && !(apiBase.protocol === 'http:' && isLoopback))
    ) {
      return errorResponse('SmartMed sign-in is not configured securely.', 503)
    }
    loginUrl = new URL('/api/auth/login', apiBase)
  } catch {
    return errorResponse('SmartMed sign-in is not configured correctly.', 503)
  }

  let upstream: Response
  try {
    upstream = await fetch(loginUrl, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: normalizedEmail, password }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    })
  } catch {
    return errorResponse('We could not reach SmartMed. Please try again shortly.', 502)
  }

  if (upstream.status === 401) {
    return errorResponse('Email or password is incorrect.', 401)
  }

  if (upstream.status === 403) {
    return errorResponse('This account cannot use the selected sign-in option.', 403)
  }

  if (!upstream.ok) {
    return errorResponse('SmartMed could not complete sign-in. Please try again shortly.', 502)
  }

  let payload: unknown
  try {
    payload = await upstream.json()
  } catch {
    return errorResponse('SmartMed returned an unexpected sign-in response.', 502)
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return errorResponse('SmartMed returned an unexpected sign-in response.', 502)
  }

  const result = payload as LoginResult
  const authenticatedRole = result.user?.role
  if (
    typeof result.token !== 'string' ||
    result.token.length === 0 ||
    result.token.length > MAX_TOKEN_LENGTH ||
    (authenticatedRole !== 'ADMIN' && authenticatedRole !== 'USER')
  ) {
    return errorResponse('SmartMed returned an unexpected sign-in response.', 502)
  }

  if (authenticatedRole !== role) {
    return errorResponse('This account cannot use the selected sign-in option.', 403)
  }

  const response = NextResponse.json(
    { role: authenticatedRole },
    { headers: { 'Cache-Control': 'no-store' } },
  )
  response.cookies.set(SESSION_COOKIE, result.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8,
  })
  return response
}
