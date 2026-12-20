import { describe, it, expect } from 'vitest'
import { executeStoreQuery } from './handler'

// Temporary real-catalog smoke test — verifies department isolation end-to-end.
describe('store query department isolation (real catalog)', () => {
  it.each(['computers', 'laptops', 'mobile', 'other'] as const)('%s returns only its own products', async (dept) => {
    const res = await executeStoreQuery(new URLSearchParams(`department=${dept}&limit=60`))
    expect(res.error).toBeUndefined()
    expect(res.products.length).toBeGreaterThan(0)
    for (const p of res.products) expect(p.department || 'other').toBe(dept)
    expect(res.pagination.total).toBeGreaterThan(0)
  })

  it('returns accurate total vs filtered count', async () => {
    const all = await executeStoreQuery(new URLSearchParams('department=computers&limit=1'))
    const filtered = await executeStoreQuery(new URLSearchParams('department=computers&brand=ASUS&limit=1'))
    expect(filtered.pagination.total).toBeLessThanOrEqual(all.pagination.total)
    expect(filtered.products.every((p: any) => p.brand === 'ASUS')).toBe(true)
  })
})
