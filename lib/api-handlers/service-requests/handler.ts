import { NextRequest, NextResponse } from 'next/server'
import { createEntity, getEntity } from '@/lib/admin/store'
import { logActivity } from '@/lib/admin/audit'
import type { ServiceRequest, Service } from '@/lib/admin/types'

// Public endpoint: customers submit a service/repair request.
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    if (!body.customerName?.trim() || !body.phone?.trim() || !body.problemDescription?.trim()) {
      return NextResponse.json({ error: 'Name, phone and problem description are required' }, { status: 400 })
    }
    if (!/^\+?[0-9\s-]{7,20}$/.test(body.phone.trim())) {
      return NextResponse.json({ error: 'Invalid phone number' }, { status: 400 })
    }

    let serviceName: string | undefined
    if (body.serviceId) {
      const service = await getEntity<Service>('services', body.serviceId)
      if (service) serviceName = service.nameEn
    }

    const now = new Date().toISOString()
    const serviceRequest: ServiceRequest = {
      id: `req-${Date.now()}`,
      serviceId: body.serviceId || undefined,
      serviceName,
      customerName: body.customerName.trim(),
      phone: body.phone.trim(),
      whatsapp: body.whatsapp?.trim() || undefined,
      email: body.email?.trim() || undefined,
      deviceType: body.deviceType || undefined,
      deviceBrand: body.deviceBrand || undefined,
      deviceModel: body.deviceModel || undefined,
      serialOrImei: body.serialOrImei || undefined,
      problemDescription: body.problemDescription.trim(),
      customerDescription: body.customerDescription || undefined,
      attachments: Array.isArray(body.attachments) ? body.attachments.slice(0, 10) : undefined,
      preferredAppointment: body.preferredAppointment || undefined,
      location: body.location || undefined,
      notes: body.notes || undefined,
      status: 'new',
      paymentStatus: 'unpaid',
      history: [{ at: now, status: 'new' }],
      createdAt: now,
      updatedAt: now,
    }
    await createEntity('service-requests', serviceRequest)
    await logActivity({
      actor: 'customer', action: 'service-request.created', entityType: 'service-request',
      entityId: serviceRequest.id, entityLabel: serviceRequest.customerName,
    })
    return NextResponse.json({ success: true, id: serviceRequest.id })
  } catch {
    return NextResponse.json({ error: 'Failed to submit request' }, { status: 500 })
  }
}
