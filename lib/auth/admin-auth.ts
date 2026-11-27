import crypto from 'node:crypto'

const ADMIN_API_KEY = process.env.ADMIN_API_KEY
const ADMIN_SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || ADMIN_API_KEY

function timingSafeEqual(actual: string, expected: string) {
  const actualBuffer = Buffer.from(actual)
  const expectedBuffer = Buffer.from(expected)
  return actualBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(actualBuffer, expectedBuffer)
}

export function isAdminRequest(request: Request): boolean {
  if (!ADMIN_API_KEY) return false
  const authHeader = request.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) {
    return timingSafeEqual(authHeader.substring(7), ADMIN_API_KEY)
  }
  if (authHeader) return timingSafeEqual(authHeader, ADMIN_API_KEY)
  const cookie = request.headers.get('cookie') || ''
  const session = cookie.match(/(?:^|;\s*)admin_session=([^;]+)/)?.[1]
  return Boolean(session && verifySignedSession(decodeURIComponent(session)))
}

export function createSignedSession(expiresAt: number) {
  if (!ADMIN_SESSION_SECRET) throw new Error('Admin session secret is not configured')
  const payloadBase64 = Buffer.from(JSON.stringify({ role: 'admin', expiresAt })).toString('base64url')
  const signature = crypto.createHmac('sha256', ADMIN_SESSION_SECRET).update(payloadBase64).digest('base64url')
  return `${payloadBase64}.${signature}`
}

export function verifySignedSession(session: string) {
  if (!ADMIN_SESSION_SECRET) return false
  const [payloadBase64, signature] = session.split('.')
  if (!payloadBase64 || !signature) return false
  const expected = crypto.createHmac('sha256', ADMIN_SESSION_SECRET).update(payloadBase64).digest('base64url')
  if (!timingSafeEqual(signature, expected)) return false
  try {
    const payload = JSON.parse(Buffer.from(payloadBase64, 'base64url').toString('utf8'))
    return payload.role === 'admin' && Number(payload.expiresAt) > Date.now()
  } catch {
    return false
  }
}

export function unauthorizedResponse() {
  return new Response(
    JSON.stringify({ success: false, error: 'Unauthorized access.' }),
    { status: 401, headers: { 'Content-Type': 'application/json' } },
  )
}

export function extractApiKey(request: Request): string | null {
  const authHeader = request.headers.get('authorization')
  if (!authHeader) return null
  return authHeader.startsWith('Bearer ') ? authHeader.substring(7) : authHeader
}
