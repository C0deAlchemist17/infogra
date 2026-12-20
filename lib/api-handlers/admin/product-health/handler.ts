import { NextRequest, NextResponse } from 'next/server'
import { JSONStorageManager } from '@/lib/importers/json-storage-manager'
import { requirePermission } from '@/lib/admin/auth-context'

// Product data-quality scan: real issues computed from the live catalog.
export async function GET(request: NextRequest) {
  const denied = await requirePermission(request, 'products', 'view')
  if (denied) return denied
  const { searchParams } = new URL(request.url)
  const issue = searchParams.get('issue')
  const department = searchParams.get('department')

  const storage = new JSONStorageManager()
  const all = await storage.getProducts()
  const products = all.filter((p: any) => !p.deletedAt)

  const issues: Record<string, any[]> = {
    'missing-name': [], 'missing-price': [], 'price-review': [], 'missing-images': [],
    'missing-brand': [], 'missing-description': [], 'missing-specs': [],
    'invalid-condition': [], 'stock-inconsistency': [], 'no-department': [],
    'duplicate-sku': [], 'missing-sku': [],
  }

  const seenSku = new Map<string, any[]>()
  for (const p of products as any[]) {
    const add = (key: string) => {
      if (department && (p.department || 'other') !== department) return
      issues[key].push({ id: p.id, name: p.name, sku: p.sku, category: p.category, department: p.department || 'other', detail: p[key] === undefined ? '' : String(p[key]).slice(0, 60) })
    }
    if (!p.name?.trim()) add('missing-name')
    if (p.price === null || p.price === undefined || Number(p.price) <= 0) add('missing-price')
    if (p.priceReview) add('price-review')
    if (!Array.isArray(p.images) || p.images.length === 0) add('missing-images')
    if (!p.brand?.trim()) add('missing-brand')
    if (!p.description?.trim()) add('missing-description')
    if (!p.specifications || Object.keys(p.specifications).length === 0) add('missing-specs')
    if (p.condition && !['new', 'refurbished', 'used', 'open box'].includes(String(p.condition).toLowerCase())) add('invalid-condition')
    if (p.stock === undefined || p.stock === null) add('stock-inconsistency')
    if (!p.department) add('no-department')
    if (!p.sku?.trim()) add('missing-sku')
    else {
      const key = String(p.sku).toLowerCase()
      if (!seenSku.has(key)) seenSku.set(key, [])
      seenSku.get(key)!.push(p)
    }
  }
  issues['duplicate-sku'] = Array.from(seenSku.entries())
    .filter(([, ps]) => ps.length > 1)
    .flatMap(([sku, ps]) => ps.map((p: any) => ({ id: p.id, name: p.name, sku, category: p.category, department: p.department || 'other', detail: `shared with ${ps.length - 1} other product(s)` })))

  const summary = Object.fromEntries(Object.entries(issues).map(([k, v]) => [k, v.length]))
  const filtered = issue ? { [issue]: issues[issue] || [] } : issues
  return NextResponse.json({ success: true, total: products.length, summary, issues: filtered })
}
