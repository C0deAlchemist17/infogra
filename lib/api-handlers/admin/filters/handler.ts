import { NextRequest, NextResponse } from 'next/server'
import { makeCrudHandler } from '@/lib/admin/crud'
import { listEntities, createEntity } from '@/lib/admin/store'
import { requirePermission } from '@/lib/admin/auth-context'
import { invalidateFilterConfigCache } from '@/lib/api-handlers/store/products/handler'
import type { FilterConfig } from '@/lib/admin/types'

const VALID_TYPES = new Set(['text', 'number', 'boolean', 'single-select', 'multi-select', 'range'])
const VALID_DEPTS = new Set(['computers', 'laptops', 'mobile', 'other'])

const crud = makeCrudHandler({
  entity: 'filter-configs',
  module: 'product-categories',
  idPrefix: 'filt',
  beforeCreate: (b) => validate(b),
  beforeUpdate: (_e: FilterConfig, patch: any) => validate(patch, true),
})

// Any config mutation must invalidate the storefront facet cache immediately.
function withInvalidation(handler: (req: NextRequest) => Promise<Response>) {
  return async (req: NextRequest) => {
    const res = await handler(req)
    invalidateFilterConfigCache()
    return res
  }
}
const POST = withInvalidation(crud.POST!)
const PUT = withInvalidation(crud.PUT!)
const DELETE = withInvalidation(crud.DELETE!)

function validate(b: any, partial = false) {
  if (!partial || b.labelEn !== undefined || b.key !== undefined) {
    if (!b.key?.trim() && !partial) return 'Filter key is required'
    if (!b.labelEn?.trim() && !partial) return 'Label is required'
  }
  if (b.type !== undefined && !VALID_TYPES.has(b.type)) return 'Invalid filter type'
  if (b.departments !== undefined) {
    if (!Array.isArray(b.departments) || b.departments.some((d: string) => !VALID_DEPTS.has(d))) return 'Invalid departments'
  }
  return null
}

// Default storefront filters seeded once, mirroring the legacy attribute-system
// coverage but expressed per department so isolation is explicit.
type SeedConfig = Partial<FilterConfig> & Pick<FilterConfig, 'key' | 'labelEn' | 'type' | 'departments' | 'displayOrder'>
const SEED: SeedConfig[] = [
  // Brand/condition/price stay on their dedicated facets; these cover spec keys.
  { key: 'Processor', labelEn: 'Processor', labelAr: 'المعالج', type: 'multi-select', departments: ['computers', 'laptops'], displayOrder: 2, visible: true, searchable: true, showOnCards: true, showOnDetail: true },
  { key: 'GPU', labelEn: 'Graphics Card', labelAr: 'كرت الشاشة', type: 'multi-select', departments: ['computers', 'laptops'], displayOrder: 3, visible: true, showOnCards: true, showOnDetail: true },
  { key: 'RAM', labelEn: 'RAM', type: 'multi-select', departments: ['computers', 'laptops', 'mobile'], displayOrder: 4, visible: true, showOnCards: true, showOnDetail: true },
  { key: 'Storage', labelEn: 'Storage', labelAr: 'التخزين', type: 'multi-select', departments: ['computers', 'laptops', 'mobile'], displayOrder: 5, visible: true, showOnCards: true, showOnDetail: true },
  { key: 'Display', labelEn: 'Screen Size', labelAr: 'حجم الشاشة', type: 'multi-select', departments: ['laptops', 'mobile'], displayOrder: 6, visible: true, showOnDetail: true },
  { key: 'OS', labelEn: 'Operating System', labelAr: 'نظام التشغيل', type: 'multi-select', departments: ['laptops', 'mobile'], displayOrder: 7, visible: true, showOnDetail: true },
  { key: 'Network', labelEn: 'Network', labelAr: 'الشبكة', type: 'multi-select', departments: ['mobile'], displayOrder: 8, visible: true, showOnDetail: true },
  { key: 'Type', labelEn: 'Type', type: 'multi-select', departments: ['computers'], displayOrder: 9, visible: true, showOnDetail: true },
]

async function ensureSeeded() {
  const existing = await listEntities<FilterConfig>('filter-configs')
  if (existing.length > 0) return existing
  const now = new Date().toISOString()
  for (let i = 0; i < SEED.length; i++) {
    const c = SEED[i]
    await createEntity<FilterConfig>('filter-configs', {
      visible: true, searchable: true, showOnCards: true, showOnDetail: true,
      ...c, id: `filt-seed-${i + 1}`, createdAt: now, updatedAt: now,
    } as FilterConfig)
  }
  return listEntities<FilterConfig>('filter-configs')
}

export async function GET(request: NextRequest) {
  const denied = await requirePermission(request, 'product-categories', 'view')
  if (denied) return denied
  const items = await ensureSeeded()
  return NextResponse.json({ success: true, items, seeded: items.length === SEED.length })
}

export { POST, PUT, DELETE }
