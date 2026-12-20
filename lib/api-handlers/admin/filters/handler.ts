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

// Default storefront filters seeded once. filter-configs is the single
// authoritative source for public storefront filters.
type SeedConfig = Partial<FilterConfig> & Pick<FilterConfig, 'key' | 'labelEn' | 'type' | 'departments' | 'displayOrder'>
// Keys mirror the real spec keys found in the catalog (verified against
// data/storage/products.json). Brand/condition/price stay on dedicated facets.
const SEED: SeedConfig[] = [
  { key: 'Type', labelEn: 'Type', labelAr: 'النوع', type: 'multi-select', departments: ['computers', 'laptops', 'mobile', 'other'], displayOrder: 1, visible: true, searchable: true, showOnCards: true, showOnDetail: true },
  { key: 'Model', labelEn: 'Model', labelAr: 'الموديل', type: 'multi-select', departments: ['computers', 'laptops', 'mobile', 'other'], displayOrder: 2, visible: true, searchable: true, showOnCards: false, showOnDetail: true },
  { key: 'Color', labelEn: 'Color', labelAr: 'اللون', type: 'multi-select', departments: ['computers', 'laptops', 'mobile', 'other'], displayOrder: 3, visible: true, showOnCards: false, showOnDetail: true },
  { key: 'Status', labelEn: 'Status', labelAr: 'الحالة', type: 'multi-select', departments: ['computers', 'laptops', 'mobile', 'other'], displayOrder: 4, visible: true, showOnCards: true, showOnDetail: true },
  { key: 'Processor', labelEn: 'Processor', labelAr: 'المعالج', type: 'multi-select', departments: ['laptops'], displayOrder: 5, visible: true, searchable: true, showOnCards: false, showOnDetail: true },
  { key: 'Ram', labelEn: 'RAM', labelAr: 'الرام', type: 'range', unit: 'GB', departments: ['laptops'], displayOrder: 6, visible: true, showOnCards: true, showOnDetail: true },
  { key: 'Hard Drive', labelEn: 'Storage', labelAr: 'التخزين', type: 'range', unit: 'GB', departments: ['laptops'], displayOrder: 7, visible: true, showOnCards: true, showOnDetail: true },
  { key: 'Video Graphics', labelEn: 'Graphics', labelAr: 'كرت الشاشة', type: 'multi-select', departments: ['laptops'], displayOrder: 8, visible: true, showOnCards: false, showOnDetail: true },
  { key: 'Display', labelEn: 'Screen', labelAr: 'الشاشة', type: 'multi-select', departments: ['laptops', 'mobile'], displayOrder: 9, visible: true, showOnCards: false, showOnDetail: true },
  { key: 'Operating System', labelEn: 'OS', labelAr: 'نظام التشغيل', type: 'multi-select', departments: ['laptops', 'mobile'], displayOrder: 10, visible: true, showOnDetail: true },
  { key: 'Battery Capacity', labelEn: 'Battery', labelAr: 'البطارية', type: 'multi-select', departments: ['mobile'], displayOrder: 11, visible: true, showOnDetail: true },
  { key: 'Connectivity', labelEn: 'Connectivity', labelAr: 'التوصيل', type: 'multi-select', departments: ['computers', 'mobile', 'other'], displayOrder: 12, visible: true, showOnDetail: true },
  { key: 'Compatible With', labelEn: 'Compatible With', labelAr: 'متوافق مع', type: 'multi-select', departments: ['computers', 'mobile', 'other'], displayOrder: 13, visible: true, showOnDetail: true },
  { key: 'Interface', labelEn: 'Interface', labelAr: 'المنفذ', type: 'multi-select', departments: ['computers'], displayOrder: 14, visible: true, showOnDetail: true },
  { key: 'Warranty', labelEn: 'Warranty', labelAr: 'الضمان', type: 'multi-select', departments: ['computers', 'laptops', 'mobile', 'other'], displayOrder: 15, visible: true, showOnDetail: true },
  { key: 'Ram', labelEn: 'RAM', labelAr: 'الرام', type: 'range', unit: 'GB', departments: ['computers'], displayOrder: 6.5, visible: true, showOnCards: true, showOnDetail: true },
  { key: 'Hard Drive', labelEn: 'Storage', labelAr: 'التخزين', type: 'range', unit: 'GB', departments: ['computers'], displayOrder: 7.5, visible: true, showOnCards: true, showOnDetail: true },
  { key: 'Screen Size', labelEn: 'Screen Size', labelAr: 'حجم الشاشة', type: 'range', unit: 'inch', departments: ['computers', 'laptops'], displayOrder: 8.5, visible: true, showOnCards: true, showOnDetail: true },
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
