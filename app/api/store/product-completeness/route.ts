import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const productData = require('../../../../data/storage/products.json')
  const categoryMap = new Map<string, { total: number; complete: number; partial: number; missing: number }>()

  for (const product of productData.products) {
    const category = String(product.category || 'uncategorized')
    const current = categoryMap.get(category) || { total: 0, complete: 0, partial: 0, missing: 0 }
    current.total += 1
    const count = product.specifications && typeof product.specifications === 'object'
      ? Object.values(product.specifications).filter((value) => value !== null && value !== '' && (!Array.isArray(value) || value.length > 0)).length
      : 0
    if (count >= 8) current.complete += 1
    else if (count > 0) current.partial += 1
    else current.missing += 1
    categoryMap.set(category, current)
  }

  const categories = Array.from(categoryMap.entries())
    .map(([category, counts]) => ({ category, ...counts }))
    .sort((a, b) => b.total - a.total)

  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    totals: categories.reduce((sum, item) => ({
      total: sum.total + item.total,
      complete: sum.complete + item.complete,
      partial: sum.partial + item.partial,
      missing: sum.missing + item.missing,
    }), { total: 0, complete: 0, partial: 0, missing: 0 }),
    categories,
  }, { headers: { 'Cache-Control': 'no-store' } })
}
