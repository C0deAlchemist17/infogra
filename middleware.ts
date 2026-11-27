import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Edge-compatible HMAC-SHA256 session verification.
// Mirrors lib/auth/admin-auth.ts verifySignedSession (Node runtime) so that
// middleware and API routes enforce the SAME cryptographic check.

function base64UrlToBytes(value: string): Uint8Array {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized.padEnd(normalized.length + (4 - normalized.length % 4) % 4, '=')
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function verifySignedSession(session: string, secret: string): Promise<boolean> {
  const [payloadBase64, signature] = session.split('.')
  if (!payloadBase64 || !signature) return false

  try {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    )
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlToBytes(signature) as BufferSource,
      new TextEncoder().encode(payloadBase64)
    )
    if (!valid) return false

    const payload = JSON.parse(new TextDecoder().decode(base64UrlToBytes(payloadBase64)))
    return payload.role === 'admin' && Number(payload.expiresAt) > Date.now()
  } catch {
    return false
  }
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname
  const isAdminArea = path.startsWith('/admin') || path.startsWith('/api/admin/')
  if (!isAdminArea || path.startsWith('/admin/login') || path.startsWith('/api/admin/login')) {
    return NextResponse.next()
  }

  const session = request.cookies.get('admin_session')?.value
  const secret = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_API_KEY

  const authorized = Boolean(session && secret && (await verifySignedSession(session, secret)))

  if (path.startsWith('/api/')) {
    if (!authorized) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    return NextResponse.next()
  }

  if (!authorized) {
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
}
