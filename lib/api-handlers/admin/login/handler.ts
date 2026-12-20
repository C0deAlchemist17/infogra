import { NextRequest, NextResponse } from 'next/server'
import crypto from 'node:crypto'
import { listEntities, createEntity, updateEntity } from '@/lib/admin/store'
import { verifyPassword, createUserSession, createOwnerSession } from '@/lib/admin/auth-context'
import { logActivity } from '@/lib/admin/audit'
import type { AdminSession } from '@/lib/admin/rbac'

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const username = String(body?.username || '').trim()
  const password = String(body?.password || '')

  // 1) Try registered users first
  const users = await listEntities<any>('users')
  const user = users.find((u: any) => u.username.toLowerCase() === username.toLowerCase() && u.status === 'active')
  if (user) {
    if (!verifyPassword(password, user.passwordHash)) {
      await logActivity({ actor: username, action: 'auth.login-failed', entityType: 'user', entityId: user.id, entityLabel: user.username })
      return NextResponse.json({ success: false, error: 'Invalid username or password.' }, { status: 401 })
    }
    const { token, session } = createUserSession(user.id)
    await createEntity<AdminSession>('admin-sessions', session)
    await updateEntity<any>('users', user.id, { lastLogin: new Date().toISOString() })
    await logActivity({ actor: user.username, action: 'auth.login', entityType: 'user', entityId: user.id, entityLabel: user.username })
    const response = NextResponse.json({ success: true, user: { username: user.username, fullName: user.fullName, role: user.role, mustChangePassword: !!user.mustChangePassword } })
    response.cookies.set('admin_session', token, {
      httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/',
      maxAge: 24 * 60 * 60,
    })
    return response
  }

  // A suspended/disabled user must NOT fall through to owner creds — but owner
  // creds are env-based and usernames differ, so check explicitly:
  const disabled = users.find((u: any) => u.username.toLowerCase() === username.toLowerCase())
  if (disabled && disabled.status !== 'active') {
    return NextResponse.json({ success: false, error: 'This account is disabled. Contact the administrator.' }, { status: 403 })
  }

  // 2) Owner env credentials (backward compatible)
  const expectedUsername = process.env.ADMIN_USERNAME
  const expectedPassword = process.env.ADMIN_PASSWORD
  if (expectedUsername && expectedPassword) {
    const usernameBuffer = Buffer.from(username)
    const passwordBuffer = Buffer.from(password)
    const usernameMatches = usernameBuffer.length === Buffer.byteLength(expectedUsername)
      && crypto.timingSafeEqual(usernameBuffer, Buffer.from(expectedUsername))
    const passwordMatches = passwordBuffer.length === Buffer.byteLength(expectedPassword)
      && crypto.timingSafeEqual(passwordBuffer, Buffer.from(expectedPassword))
    if (usernameMatches && passwordMatches) {
      const token = createOwnerSession()
      await logActivity({ actor: 'owner', action: 'auth.login', entityType: 'user', entityId: 'owner', entityLabel: 'owner' })
      const response = NextResponse.json({ success: true, user: { username: 'owner', fullName: 'Owner', role: 'super-admin' } })
      response.cookies.set('admin_session', token, {
        httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/',
        maxAge: 24 * 60 * 60,
      })
      return response
    }
  }

  if (!expectedUsername || !expectedPassword) {
    return NextResponse.json({ success: false, error: 'Admin authentication is not configured.' }, { status: 503 })
  }
  return NextResponse.json({ success: false, error: 'Invalid username or password.' }, { status: 401 })
}

// Logout — revokes the current session record if present
export async function DELETE(request: NextRequest) {
  const cookie = request.headers.get('cookie') || ''
  const session = cookie.match(/(?:^|;\s*)admin_session=([^;]+)/)?.[1]
  if (session) {
    try {
      const [payloadBase64] = decodeURIComponent(session).split('.')
      const payload = JSON.parse(Buffer.from(payloadBase64, 'base64url').toString('utf8'))
      if (payload.sessionId) {
        const { updateEntity } = await import('@/lib/admin/store')
        await updateEntity<AdminSession>('admin-sessions', payload.sessionId, { revoked: true } as Partial<AdminSession>)
      }
    } catch { /* ignore */ }
  }
  const response = NextResponse.json({ success: true })
  response.cookies.set('admin_session', '', { httpOnly: true, path: '/', maxAge: 0 })
  return response
}
