import crypto from 'node:crypto'
import { isAdminRequest } from '@/lib/auth/admin-auth'
import { listEntities, getEntity, createEntity } from './store'
import { hasPermission, type AdminUser, type AdminSession, type Module, type Action } from './rbac'
import { logActivity } from './audit'
import { NextResponse } from 'next/server'

// ---------- Password hashing (scrypt) ----------

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false
  const candidate = crypto.scryptSync(password, salt, 64)
  const expected = Buffer.from(hash, 'hex')
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected)
}

// ---------- Session payload v2 ----------

interface SessionPayload {
  role: 'admin' | 'user'
  userId?: string
  sessionId?: string
  expiresAt: number
}

function sessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_API_KEY
}

function signPayload(payload: SessionPayload): string {
  const secret = sessionSecret()
  if (!secret) throw new Error('Admin session secret is not configured')
  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = crypto.createHmac('sha256', secret).update(payloadBase64).digest('base64url')
  return `${payloadBase64}.${signature}`
}

function verifyPayloadSignature(token: string, payloadBase64: string, signature: string | undefined): boolean {
  const secret = sessionSecret()
  if (!secret || !signature) return false
  const expected = crypto.createHmac('sha256', secret).update(payloadBase64).digest('base64url')
  const a = Buffer.from(signature)
  const b = Buffer.from(expected)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export function createUserSession(userId: string, ttlMs = 24 * 60 * 60 * 1000) {
  const session: AdminSession = {
    id: `sess-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
    userId,
    createdAt: new Date().toISOString(),
    expiresAt: Date.now() + ttlMs,
  }
  const token = signPayload({ role: 'user', userId, sessionId: session.id, expiresAt: session.expiresAt })
  return { token, session }
}

export function createOwnerSession() {
  return signPayload({ role: 'admin', expiresAt: Date.now() + 24 * 60 * 60 * 1000 })
}

async function readSessionPayload(cookieHeader: string | null): Promise<SessionPayload | null> {
  if (!cookieHeader) return null
  const session = cookieHeader.match(/(?:^|;\s*)admin_session=([^;]+)/)?.[1]
  if (!session) return null
  const decoded = decodeURIComponent(session)
  // v2 payloads carry userId/sessionId; legacy ones carry role:'admin'
  const [payloadBase64] = decoded.split('.')
  try {
    const payload = JSON.parse(Buffer.from(payloadBase64, 'base64url').toString('utf8')) as SessionPayload
    if (payload.role === 'user' && payload.userId && payload.sessionId) {
      const [, signature] = decoded.split('.')
      if (!verifyPayloadSignature(decoded, payloadBase64, signature)) return null
      const record = await getEntity<AdminSession>('admin-sessions', payload.sessionId)
      if (!record || record.revoked || record.expiresAt < Date.now() || record.userId !== payload.userId) return null
      return payload
    }
    // legacy owner session
    const [, legacySig] = decoded.split('.')
    if (verifyPayloadSignature(decoded, payloadBase64, legacySig)) {
      const legacy = JSON.parse(Buffer.from(payloadBase64, 'base64url').toString('utf8'))
      if (legacy.role === 'admin' && Number(legacy.expiresAt) > Date.now()) {
        return { role: 'admin', expiresAt: Number(legacy.expiresAt) }
      }
    }
  } catch { /* fall through */ }
  return null
}

// ---------- Auth context ----------

export type AuthContext =
  | { kind: 'owner' }
  | { kind: 'user'; user: AdminUser; sessionId?: string }
  | null

const SUPER_USER: AdminUser = {
  id: 'owner', fullName: 'Owner', username: 'owner',
  passwordHash: '', role: 'super-admin', permissions: {},
  status: 'active', createdAt: '',
}

export async function getAuthContext(request: Request): Promise<AuthContext> {
  // Bearer API key = owner-level machine access (existing behavior)
  const authHeader = request.headers.get('authorization')
  if (authHeader && isAdminRequest(request)) return { kind: 'owner' }

  const payload = await readSessionPayload(request.headers.get('cookie'))
  if (!payload) return null
  if (payload.role === 'admin') return { kind: 'owner' }

  const user = await getEntity<AdminUser>('users', payload.userId!)
  if (!user || user.status !== 'active') return null
  user.lastActivity = new Date().toISOString()
  return { kind: 'user', user, sessionId: payload.sessionId }
}

export function isAuthenticated(ctx: AuthContext): boolean {
  return ctx !== null
}

export function can(ctx: AuthContext, module: Module, action: Action): boolean {
  if (!ctx) return false
  if (ctx.kind === 'owner') return true
  return hasPermission(ctx.user, module, action)
}

export function forbiddenResponse(message = 'You do not have permission to perform this action.') {
  return NextResponse.json({ success: false, error: message }, { status: 403 })
}

export function unauthorizedResponseV2() {
  return NextResponse.json({ success: false, error: 'Unauthorized access.' }, { status: 401 })
}

// Returns a 401/403 response if denied, null if allowed.
export async function requirePermission(
  request: Request, module: Module, action: Action,
): Promise<Response | null> {
  const ctx = await getAuthContext(request)
  if (!ctx) {
    await logActivity({ actor: 'anonymous', action: 'auth.forbidden-attempt', entityType: 'api', entityId: module, note: `No session for ${module}:${action}` })
    return unauthorizedResponseV2()
  }
  if (!can(ctx, module, action)) {
    const actor = ctx.kind === 'owner' ? 'owner' : ctx.user.username
    await logActivity({ actor, action: 'auth.forbidden-attempt', entityType: 'api', entityId: module, note: `Denied ${action} on ${module}` })
    return forbiddenResponse()
  }
  return null
}

export async function requireAuth(request: Request): Promise<Response | null> {
  const ctx = await getAuthContext(request)
  if (!ctx) return unauthorizedResponseV2()
  return null
}

// ---------- Session management helpers ----------

export async function revokeSession(sessionId: string, by: string) {
  const { updateEntity } = await import('./store')
  await updateEntity<AdminSession>('admin-sessions', sessionId, { revoked: true })
  await logActivity({ actor: by, action: 'session.revoked', entityType: 'session', entityId: sessionId })
}

export async function revokeAllUserSessions(userId: string, by: string, exceptSessionId?: string) {
  const sessions = await listEntities<AdminSession>('admin-sessions')
  for (const s of sessions) {
    if (s.userId === userId && !s.revoked && s.id !== exceptSessionId) {
      const { updateEntity } = await import('./store')
      await updateEntity<AdminSession>('admin-sessions', s.id, { revoked: true })
    }
  }
  await logActivity({ actor: by, action: 'session.revoked-all', entityType: 'user', entityId: userId })
}

export { SUPER_USER }
