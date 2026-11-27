import { NextResponse } from 'next/server'

const RATE_LIMIT = new Map<string, { count: number; resetAt: number }>()
const MAX_REQUESTS = 10
const WINDOW_MS = 60 * 60 * 1000
const RESEND_ENDPOINT = 'https://api.resend.com/emails'
const FETCH_TIMEOUT_MS = 10000

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const entry = RATE_LIMIT.get(ip)
  if (!entry || now > entry.resetAt) {
    RATE_LIMIT.set(ip, { count: 1, resetAt: now + WINDOW_MS })
    return false
  }
  if (entry.count >= MAX_REQUESTS) return true
  entry.count++
  return false
}

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown'
    if (isRateLimited(ip)) {
      return NextResponse.json({ success: false, error: 'rate_limited' }, { status: 429 })
    }

    const { message, userEmail, userName } = await request.json().catch(() => ({}))
    const text = String(message || '').trim()
    if (!text || text.length > 4000) {
      return NextResponse.json({ success: false, error: 'invalid_message' }, { status: 400 })
    }

    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: 'delivery_unavailable' },
        { status: 503 }
      )
    }

    const toEmail = process.env.CONTACT_TO_EMAIL || 'infograofficial1@gmail.com'
    const fromEmail = process.env.CONTACT_FROM_EMAIL || 'INFOGRA Contact <onboarding@resend.dev>'

    const res = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject: `Assistant message from ${String(userName || 'visitor').slice(0, 60)}`,
        text: [
          'Message from INFOGRA website assistant:',
          '',
          `From: ${String(userName || 'Website Visitor')}`,
          userEmail ? `Email: ${String(userEmail).slice(0, 120)}` : '',
          '',
          text,
        ].filter(Boolean).join('\n'),
      }),
    })

    if (!res.ok) {
      const detail = await res.text().catch(() => '')
      console.error('[send-message] provider error:', res.status, detail.slice(0, 300))
      return NextResponse.json({ success: false, error: 'delivery_failed' }, { status: 502 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('send-message error:', error)
    return NextResponse.json({ success: false, error: 'internal_error' }, { status: 500 })
  }
}
