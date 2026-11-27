import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname
  const isAdminApi = path.startsWith('/api/admin/') && !path.startsWith('/api/admin/login')
  if (isAdminApi) {
    const session = request.cookies.get('admin_session')
    if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }

  // Check if it's an admin route (excluding login)
  if (path.startsWith('/admin') && !path.startsWith('/admin/login')) {
    const session = request.cookies.get('admin_session')
    if (!session) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
    const [payloadBase64, signature] = session.value.split('.')
    if (!payloadBase64 || !signature) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
    try {
      const normalized = payloadBase64.replace(/-/g, '+').replace(/_/g, '/')
      const padded = normalized.padEnd(normalized.length + (4 - normalized.length % 4) % 4, '=')
      const payload = JSON.parse(atob(padded))
      if (payload.role !== 'admin' || Number(payload.expiresAt) <= Date.now()) {
        return NextResponse.redirect(new URL('/admin/login', request.url))
      }
    } catch {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
}
