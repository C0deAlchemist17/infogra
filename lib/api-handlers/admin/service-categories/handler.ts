import { NextRequest, NextResponse } from 'next/server'
import { requirePermission } from '@/lib/admin/auth-context'
import { listEntities, createEntity, updateEntity } from '@/lib/admin/store'
import { logActivity } from '@/lib/admin/audit'
import type { ServiceCategory } from '@/lib/admin/types'

export const DEFAULT_CATEGORIES: Omit<ServiceCategory, 'createdAt' | 'updatedAt'>[] = [
  { id: 'cat-mobile-repair', nameEn: 'Mobile Repair', slug: 'mobile-repair', order: 1, visible: true },
  { id: 'cat-iphone-repair', nameEn: 'iPhone Repair', slug: 'iphone-repair', order: 2, visible: true },
  { id: 'cat-android-repair', nameEn: 'Android Repair', slug: 'android-repair', order: 3, visible: true },
  { id: 'cat-laptop-repair', nameEn: 'Laptop Repair', slug: 'laptop-repair', order: 4, visible: true },
  { id: 'cat-computer-repair', nameEn: 'Computer Repair', slug: 'computer-repair', order: 5, visible: true },
  { id: 'cat-desktop-maintenance', nameEn: 'Desktop Maintenance', slug: 'desktop-maintenance', order: 6, visible: true },
  { id: 'cat-tv-monitor-repair', nameEn: 'TV & Monitor Repair', slug: 'tv-monitor-repair', order: 7, visible: true },
  { id: 'cat-software-services', nameEn: 'Software Services', slug: 'software-services', order: 8, visible: true },
  { id: 'cat-hardware-services', nameEn: 'Hardware Services', slug: 'hardware-services', order: 9, visible: true },
  { id: 'cat-diagnostics', nameEn: 'Diagnostics', slug: 'diagnostics', order: 10, visible: true },
  { id: 'cat-data-recovery', nameEn: 'Data Recovery', slug: 'data-recovery', order: 11, visible: true },
  { id: 'cat-installation', nameEn: 'Installation & Configuration', slug: 'installation-configuration', order: 12, visible: true },
]

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

async function ensureSeeded() {
  const existing = await listEntities<ServiceCategory>('service-categories')
  if (existing.length > 0) return existing
  const now = new Date().toISOString()
  for (const c of DEFAULT_CATEGORIES) {
    await createEntity<ServiceCategory>('service-categories', { ...c, createdAt: now, updatedAt: now } as ServiceCategory)
  }
  return listEntities<ServiceCategory>('service-categories')
}

export async function GET(request: NextRequest) {
  const denied = await requirePermission(request, 'service-categories', 'view')
  if (denied) return denied
  const categories = await ensureSeeded()
  return NextResponse.json({ success: true, categories: categories.sort((a, b) => a.order - b.order) })
}

export async function POST(request: NextRequest) {
  const denied = await requirePermission(request, 'service-categories', 'create')
  if (denied) return denied
  try {
    const body = await request.json()
    if (!body.nameEn?.trim()) return NextResponse.json({ error: 'Category name is required' }, { status: 400 })
    const now = new Date().toISOString()
    const all = await listEntities<ServiceCategory>('service-categories')
    const category: ServiceCategory = {
      id: `scc-${Date.now()}`,
      nameEn: body.nameEn.trim(),
      nameAr: body.nameAr,
      slug: body.slug || slugify(body.nameEn),
      description: body.description,
      icon: body.icon,
      image: body.image,
      order: body.order ?? all.length + 1,
      visible: body.visible !== false,
      createdAt: now,
      updatedAt: now,
    }
    await createEntity('service-categories', category)
    await logActivity({ actor: 'admin', action: 'service-category.created', entityType: 'service-category', entityId: category.id, entityLabel: category.nameEn })
    return NextResponse.json({ success: true, category })
  } catch {
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const denied = await requirePermission(request, 'service-categories', 'edit')
  if (denied) return denied
  try {
    const body = await request.json()
    const { id, ...patch } = body
    if (!id) return NextResponse.json({ error: 'Category ID required' }, { status: 400 })
    const updated = await updateEntity<ServiceCategory>('service-categories', id, { ...patch, updatedAt: new Date().toISOString() } as Partial<ServiceCategory>)
    if (!updated) return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    await logActivity({ actor: 'admin', action: 'service-category.updated', entityType: 'service-category', entityId: id, entityLabel: updated.nameEn })
    return NextResponse.json({ success: true, category: updated })
  } catch {
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 })
  }
}
