import { NextRequest, NextResponse } from 'next/server'
import crypto from 'node:crypto'
import { createSignedSession } from '@/lib/auth/admin-auth'

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const username = String(body?.username || '')
  const password = String(body?.password || '')
  const expectedUsername = process.env.ADMIN_USERNAME
  const expectedPassword = process.env.ADMIN_PASSWORD

  if (!expectedUsername || !expectedPassword) {
    return NextResponse.json({ success: false, error: 'Admin authentication is not configured.' }, { status: 503 })
  }

  const usernameBuffer = Buffer.from(username)
  const passwordBuffer = Buffer.from(password)
  const usernameMatches = usernameBuffer.length === Buffer.byteLength(expectedUsername)
    && crypto.timingSafeEqual(usernameBuffer, Buffer.from(expectedUsername))
  const passwordMatches = passwordBuffer.length === Buffer.byteLength(expectedPassword)
    && crypto.timingSafeEqual(passwordBuffer, Buffer.from(expectedPassword))

  if (!usernameMatches || !passwordMatches) {
    return NextResponse.json({ success: false, error: 'Invalid username or password.' }, { status: 401 })
  }

  const session = createSignedSession(Date.now() + 24 * 60 * 60 * 1000)
  const response = NextResponse.json({ success: true })
  response.cookies.set('admin_session', session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 24 * 60 * 60,
  })
  return response
}
