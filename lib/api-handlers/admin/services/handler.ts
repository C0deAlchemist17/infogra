import { NextRequest, NextResponse } from 'next/server'
import { requirePermission } from '@/lib/admin/auth-context'
import { listEntities, getEntity, createEntity, updateEntity } from '@/lib/admin/store'
import { logActivity } from '@/lib/admin/audit'
import type { Service } from '@/lib/admin/types'

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

const EDITABLE = [
  'slug','nameEn','nameAr','code','categoryId','deviceType','brandCompatibility','modelCompatibility',
  'shortDescription','description','instructions','requiredCustomerInfo','pricingModel',
  'priceFixed','priceStarting','priceMin','priceMax','currency','priceDisplay',
  'estimatedDurationMin','estimatedDurationMax','appointmentRequired','walkInAccepted',
  'workingDays','workingHours','warrantyAvailable','warrantyDuration','warrantyConditions',
  'warrantyExclusions','images','mainImage','status','featured','homepagePlacement',
  'publishAt','tags','faq',
] as const

function sanitize(input: Record<string, any>) {
  const out: Record<string, any> = {}
  for (const key of EDITABLE) if (input[key] !== undefined) out[key] = input[key]
  return out
}

export async function GET(request: NextRequest) {
  const denied = await requirePermission(request, 'services', 'view')
  if (denied) return denied
  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')
  const categoryId = searchParams.get('categoryId')
  const search = (searchParams.get('search') || '').toLowerCase()
  let services = await listEntities<Service>('services')
  if (status) services = services.filter((s) => s.status === status)
  if (categoryId) services = services.filter((s) => s.categoryId === categoryId)
  if (search) services = services.filter((s) =>
    [s.nameEn, s.nameAr, s.code, s.slug].some((v) => v?.toLowerCase().includes(search)))
  return NextResponse.json({ success: true, services })
}

export async function POST(request: NextRequest) {
  const denied = await requirePermission(request, 'services', 'create')
  if (denied) return denied
  try {
    const body = await request.json()
    if (!body.nameEn?.trim()) return NextResponse.json({ error: 'Service name is required' }, { status: 400 })
    const now = new Date().toISOString()
    const service: Service = {
      id: `svc-${Date.now()}`,
      slug: body.slug || slugify(body.nameEn),
      nameEn: body.nameEn.trim(),
      pricingModel: body.pricingModel || 'quote',
      currency: 'EGP',
      priceDisplay: body.priceDisplay || 'quote',
      images: Array.isArray(body.images) ? body.images : [],
      status: body.status || 'draft',
      categoryId: body.categoryId || 'uncategorized',
      createdAt: now,
      updatedAt: now,
      ...sanitize(body),
    }
    await createEntity('services', service)
    await logActivity({ actor: 'admin', action: 'service.created', entityType: 'service', entityId: service.id, entityLabel: service.nameEn })
    return NextResponse.json({ success: true, service })
  } catch {
    return NextResponse.json({ error: 'Failed to create service' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const denied = await requirePermission(request, 'services', 'edit')
  if (denied) return denied
  try {
    const body = await request.json()
    const { id, ...patch } = body
    if (!id) return NextResponse.json({ error: 'Service ID required' }, { status: 400 })
    const existing = await getEntity<Service>('services', id)
    if (!existing) return NextResponse.json({ error: 'Service not found' }, { status: 404 })
    const clean = sanitize(patch)
    if (clean.nameEn !== undefined) clean.nameEn = String(clean.nameEn).trim()
    const updated = await updateEntity<Service>('services', id, { ...clean, updatedAt: new Date().toISOString() } as Partial<Service>)
    await logActivity({
      actor: 'admin', action: 'service.updated', entityType: 'service', entityId: id,
      entityLabel: updated?.nameEn, newValue: Object.keys(clean).join(', '),
    })
    return NextResponse.json({ success: true, service: updated })
  } catch {
    return NextResponse.json({ error: 'Failed to update service' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const denied = await requirePermission(request, 'services', 'delete')
  if (denied) return denied
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  const permanent = searchParams.get('permanent') === '1'
  if (!id) return NextResponse.json({ error: 'Service ID required' }, { status: 400 })
  const existing = await getEntity<Service>('services', id)
  if (!existing) return NextResponse.json({ error: 'Service not found' }, { status: 404 })
  if (permanent) {
    const { deleteEntity } = await import('@/lib/admin/store')
    await deleteEntity('services', id)
    await logActivity({ actor: 'admin', action: 'service.deleted', entityType: 'service', entityId: id, entityLabel: existing.nameEn })
    return NextResponse.json({ success: true, deleted: true })
  }
  await updateEntity<Service>('services', id, { status: 'archived', deletedAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
  await logActivity({ actor: 'admin', action: 'service.archived', entityType: 'service', entityId: id, entityLabel: existing.nameEn })
  return NextResponse.json({ success: true, archived: true })
}
