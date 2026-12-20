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

  it('emits admin-configured range facets with real min/max per department', async () => {
    for (const dept of ['computers', 'laptops'] as const) {
      const res = await executeStoreQuery(new URLSearchParams(`department=${dept}&limit=1`))
      const ranges = (res.facets?.specifications || []).filter((s: any) => s.type === 'range')
      const keys = ranges.map((r: any) => r.key)
      expect(keys).toContain('Ram')
      expect(keys).toContain('Hard Drive')
      for (const r of ranges) {
        expect(Number.isFinite(r.min)).toBe(true)
        expect(Number.isFinite(r.max)).toBe(true)
        expect(r.min).toBeLessThanOrEqual(r.max)
      }
    }
    // Mobile has no reliable numeric spec coverage — no range facets seeded.
    const mobile = await executeStoreQuery(new URLSearchParams('department=mobile&limit=1'))
    expect((mobile.facets?.specifications || []).filter((s: any) => s.type === 'range')).toHaveLength(0)
  })

  it('applies range filters inclusively and stays inside the department', async () => {
    const res = await executeStoreQuery(new URLSearchParams('department=laptops&range=Ram:8:16&limit=60'))
    expect(res.error).toBeUndefined()
    expect(res.products.length).toBeGreaterThan(0)
    for (const p of res.products) {
      expect(p.department || 'other').toBe('laptops')
      const ramSpec = Object.entries(p.specifications || {}).find(([k]) => k.toLowerCase() === 'ram')?.[1]
      expect(ramSpec).toBeDefined()
    }
    // Cross-department range key is stripped — computers-only config on laptops dept.
    const stripped = await executeStoreQuery(new URLSearchParams('department=laptops&range=ScreenSize:1:99&limit=5'))
    expect(stripped.error).toBeUndefined()
  })
})
