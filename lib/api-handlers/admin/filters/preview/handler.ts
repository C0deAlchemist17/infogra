import { NextRequest, NextResponse } from 'next/server'
import { requirePermission } from '@/lib/admin/auth-context'
import { executeStoreQuery } from '@/lib/api-handlers/store/products/handler'
import { listEntities } from '@/lib/admin/store'
import { CATEGORY_ATTRIBUTES } from '@/lib/catalog/attribute-system'
import type { FilterConfig } from '@/lib/admin/types'

const VALID_DEPARTMENTS = new Set(['computers', 'laptops', 'mobile', 'other', 'review'])

// Admin filter preview — runs the exact same pipeline as the public
// /api/store/products endpoint so preview == storefront behavior.
export async function GET(request: NextRequest) {
  const denied = await requirePermission(request, 'product-categories', 'view')
  if (denied) return denied

  const url = new URL(request.url)
  const department = url.searchParams.get('department') || 'computers'
  if (!VALID_DEPARTMENTS.has(department)) {
    return NextResponse.json({ error: 'Invalid department' }, { status: 400 })
  }

  const params = new URLSearchParams(url.searchParams)
  params.set('department', department)
  params.set('limit', params.get('limit') || '12')

  const result = await executeStoreQuery(params)
  if (result?.error) {
    return NextResponse.json({ error: result.error }, { status: result.status || 400 })
  }

  // Coverage diagnostics: which configured filters have data vs. are empty,
  // and which spec keys appear on products but have no config.
  const configs = (await listEntities<FilterConfig>('filter-configs'))
    .filter((c) => c.visible !== false)
    .filter((c) => !c.departments?.length || c.departments.includes(department as any))
    .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999))

  const emittedKeys = new Set((result.facets?.specifications || []).map((s: any) => s.key))
  const diagnostics = configs.map((c) => ({
    key: c.key,
    label: c.labelEn,
    configured: true,
    hasValues: emittedKeys.has(c.key),
    departments: c.departments,
  }))
  for (const spec of result.facets?.specifications || []) {
    if (!configs.some((c) => c.key === spec.key)) {
      diagnostics.push({ key: spec.key, label: spec.key, configured: false, hasValues: true, departments: [] })
    }
  }

  // Legacy migration report: attribute-system.ts is no longer imported by the
  // storefront; this diff shows which of its facet keys are covered by admin
  // configs and which would be lost if it were deleted.
  const legacyKeys = new Set<string>()
  for (const attrs of Object.values(CATEGORY_ATTRIBUTES)) {
    for (const a of attrs) if (a.facetKey !== 'price' && a.facetKey !== 'brand') legacyKeys.add(a.key)
  }
  const configKeys = new Set(configs.map((c) => c.key.toLowerCase()))
  const legacyCoverage = {
    totalLegacyKeys: legacyKeys.size,
    coveredByConfigs: Array.from(legacyKeys).filter((k) => configKeys.has(k.toLowerCase())),
    missingFromConfigs: Array.from(legacyKeys).filter((k) => !configKeys.has(k.toLowerCase())),
  }

  return NextResponse.json({
    success: true,
    department,
    legacyCoverage,
    products: (result.products || []).slice(0, 12).map((p: any) => ({ id: p.id, name: p.name, price: p.price, department: p.department })),
    total: result.pagination?.total ?? 0,
    facets: result.facets,
    filterDiagnostics: diagnostics,
  })
}
