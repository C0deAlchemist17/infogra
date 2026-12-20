import { NextRequest, NextResponse } from 'next/server'
import { requirePermission } from '@/lib/admin/auth-context'
import { listEntities, getEntity, updateEntity } from '@/lib/admin/store'
import { logActivity } from '@/lib/admin/audit'
import { REQUEST_STATUSES, type ServiceRequest, type RequestStatus } from '@/lib/admin/types'

const EDITABLE = [
  'serviceId','serviceName','customerName','phone','whatsapp','email','deviceType','deviceBrand',
  'deviceModel','serialOrImei','problemDescription','customerDescription','attachments',
  'preferredAppointment','location','notes','assignedTechnician','internalNotes',
  'estimatedQuotation','finalQuotation','paymentStatus','warrantyInfo',
] as const

export async function GET(request: NextRequest) {
  const denied = await requirePermission(request, 'service-requests', 'view')
  if (denied) return denied
  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')
  const search = (searchParams.get('search') || '').toLowerCase()
  let requests = await listEntities<ServiceRequest>('service-requests')
  if (status) requests = requests.filter((r) => r.status === status)
  if (search) requests = requests.filter((r) =>
    [r.customerName, r.phone, r.serviceName, r.deviceModel, r.problemDescription]
      .some((v) => v?.toLowerCase().includes(search)))
  requests.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return NextResponse.json({ success: true, requests, statuses: REQUEST_STATUSES })
}

export async function PUT(request: NextRequest) {
  const denied = await requirePermission(request, 'service-requests', 'edit')
  if (denied) return denied
  try {
    const body = await request.json()
    const { id, status, note, ...fields } = body
    if (!id) return NextResponse.json({ error: 'Request ID required' }, { status: 400 })
    const existing = await getEntity<ServiceRequest>('service-requests', id)
    if (!existing) return NextResponse.json({ error: 'Request not found' }, { status: 404 })

    const patch: Record<string, any> = { updatedAt: new Date().toISOString() }
    for (const key of EDITABLE) if (fields[key] !== undefined) patch[key] = fields[key]

    const history = [...(existing.history || [])]
    if (status && status !== existing.status) {
      if (!REQUEST_STATUSES.includes(status as RequestStatus)) {
        return NextResponse.json({ error: `Invalid status: ${status}` }, { status: 400 })
      }
      patch.status = status
      history.push({ at: new Date().toISOString(), status: status as RequestStatus, note })
      patch.history = history
      await logActivity({
        actor: 'admin', action: 'service-request.status-changed', entityType: 'service-request',
        entityId: id, entityLabel: existing.customerName,
        previousValue: existing.status, newValue: status, note,
      })
    }

    const updated = await updateEntity<ServiceRequest>('service-requests', id, patch as Partial<ServiceRequest>)
    if (Object.keys(fields).length > 0) {
      await logActivity({
        actor: 'admin', action: 'service-request.updated', entityType: 'service-request',
        entityId: id, entityLabel: existing.customerName, newValue: Object.keys(fields).join(', '),
      })
    }
    return NextResponse.json({ success: true, request: updated })
  } catch {
    return NextResponse.json({ error: 'Failed to update request' }, { status: 500 })
  }
}
