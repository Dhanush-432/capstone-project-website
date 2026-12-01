import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return NextResponse.json({ error: 'This sign-out request could not be verified.' }, { status: 403 })
      }
    } catch {
      return NextResponse.json({ error: 'This sign-out request could not be verified.' }, { status: 403 })
    }
  }

  const response = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
  response.cookies.set('smartmed_access_token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
  return response
}
