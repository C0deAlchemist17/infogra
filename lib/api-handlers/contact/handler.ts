import { NextRequest, NextResponse } from 'next/server'
import { createHash, randomBytes } from 'crypto'
import { createEntity, listEntities, updateEntity } from '@/lib/admin/store'

const RATE_LIMIT = new Map<string, { count: number; resetAt: number }>()
const MAX_REQUESTS = 5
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

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

async function sendEmail(params: { to: string; from: string; subject: string; text: string; replyTo?: string }) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return { ok: false as const, reason: 'not_configured' as const }

  const res = await fetch(RESEND_ENDPOINT, {
    method: 'POST',
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: params.from,
      to: [params.to],
      subject: params.subject,
      text: params.text,
      ...(params.replyTo ? { reply_to: params.replyTo } : {}),
    }),
  })

  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    console.error('[Contact] Email provider rejected message:', res.status, detail.slice(0, 300))
    return { ok: false as const, reason: 'provider_error' as const }
  }
  return { ok: true as const }
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown'

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const { name, email, subject, message, phone, company, honeypot } = body

    if (honeypot) {
      return NextResponse.json({ success: true })
    }

    if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 })
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 })
    }

    if (message.length > 5000 || String(name).length > 200 || String(subject).length > 200) {
      return NextResponse.json({ error: 'Message is too long.' }, { status: 400 })
    }

    // Persist first — an enquiry must never be lost because email fails.
    const fingerprint = createHash('sha256')
      .update([email.trim().toLowerCase(), subject.trim().toLowerCase(), message.trim()].join('|'))
      .digest('hex')

    // Duplicate guard: identical enquiry within the window is not re-saved
    // or re-sent — prevents spam retries and duplicate admin entries.
    const DEDUPE_WINDOW_MS = 15 * 60 * 1000
    const existing = await listEntities<any>('contact-enquiries')
    const duplicate = existing.find(
      (e) => e.fingerprint === fingerprint && Date.now() - new Date(e.createdAt).getTime() < DEDUPE_WINDOW_MS
    )
    if (duplicate) {
      return NextResponse.json({ success: true, duplicate: true, emailDelivered: duplicate.emailStatus === 'sent' })
    }

    const enquiryId = `enq-${Date.now().toString(36)}-${randomBytes(3).toString('hex')}`
    const now = new Date().toISOString()
    await createEntity('contact-enquiries', {
      id: enquiryId,
      name: name.trim(),
      email: email.trim(),
      phone: phone?.trim() || '',
      company: company?.trim() || '',
      subject: subject.trim(),
      message: message.trim(),
      fingerprint,
      status: 'new',
      emailStatus: 'pending',
      createdAt: now,
      updatedAt: now,
    })

    const toEmail = process.env.CONTACT_TO_EMAIL || 'infograofficial1@gmail.com'
    const fromEmail = process.env.CONTACT_FROM_EMAIL || 'INFOGRA Contact <onboarding@resend.dev>'

    const textBody = [
      'New message received from INFOGRA website:',
      '',
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      phone?.trim() ? `Phone: ${phone.trim()}` : '',
      company?.trim() ? `Company: ${company.trim()}` : '',
      '',
      `Subject: ${subject.trim()}`,
      '',
      'Message:',
      message.trim(),
      '',
      '---',
      'Sent from INFOGRA website contact form',
    ].filter(Boolean).join('\n')

    const result = await sendEmail({
      to: toEmail,
      from: fromEmail,
      subject: `New Contact: ${subject.trim().slice(0, 120)}`,
      text: textBody,
      replyTo: email.trim(),
    })

    // Record delivery outcome separately from enquiry persistence.
    await updateEntity<any>('contact-enquiries', enquiryId, {
      emailStatus: result.ok ? 'sent' : result.reason,
      emailSentAt: result.ok ? new Date().toISOString() : undefined,
      updatedAt: new Date().toISOString(),
    })

    if (!result.ok) {
      // The enquiry is safely stored and visible to admins; only the email
      // notification failed. Report honestly but do not lose the message.
      console.error('[Contact] Delivery failed (enquiry saved):', result.reason)
      return NextResponse.json({ success: true, emailDelivered: false, code: 'email_failed' })
    }

    console.log('[Contact] Message delivered:', { to: toEmail, subject: subject.trim().slice(0, 80) })
    return NextResponse.json({ success: true, emailDelivered: true })
  } catch (error) {
    console.error('Contact form API error:', error)
    return NextResponse.json({ error: 'Failed to process request.' }, { status: 500 })
  }
}
