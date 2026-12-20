import { describe, it, expect } from 'vitest'
import { publicVariants, variantDimensions, matchVariant, variantView, normalizeVariant, sanitizeVariants } from './variants'

const product = {
  id: 'p1', name: 'RAM Kit', price: 1000, stock: 5, sku: 'BASE',
  variants: [
    { id: 'v1', sku: 'RAM-8', label: '8GB', attributes: { RAM: '8GB', Color: 'Black' }, price: 1000, stock: 3, supplier: 'SECRET', costPrice: 800 },
    { id: 'v2', sku: 'RAM-16', label: '16GB', attributes: { RAM: '16GB', Color: 'Black' }, price: 1800, stock: 0, available: true },
    { id: 'v3', sku: 'RAM-8-W', label: '8GB White', attributes: { RAM: '8GB', Color: 'White' }, price: 1100, stock: 2 },
  ],
}

describe('product variants', () => {
  it('sanitizes variants and strips internal fields', () => {
    const vs = publicVariants(product)
    expect(vs).toHaveLength(3)
    expect((vs[0] as any).supplier).toBeUndefined()
    expect((vs[0] as any).costPrice).toBeUndefined()
    expect(vs[0].price).toBe(1000)
  })

  it('returns empty for products without variants', () => {
    expect(publicVariants({ id: 'x' })).toEqual([])
    expect(publicVariants(null)).toEqual([])
  })

  it('detects differentiating dimensions only', () => {
    const dims = variantDimensions(publicVariants(product))
    expect(dims).toContain('RAM')
    expect(dims).toContain('Color')
    // a dimension with a single value across all variants is hidden
    const p2 = { ...product, variants: product.variants.map((v: any) => ({ ...v, attributes: { ...v.attributes, Type: 'DDR4' } })) }
    expect(variantDimensions(publicVariants(p2))).not.toContain('Type')
  })

  it('matches variants by selected dimensions', () => {
    const vs = publicVariants(product)
    expect(matchVariant(vs, { RAM: '16GB' })?.id).toBe('v2')
    expect(matchVariant(vs, { RAM: '8GB', Color: 'White' })?.id).toBe('v3')
    expect(matchVariant(vs, { RAM: '32GB' })).toBeNull()
    // prefers in-stock variant when several match
    const p = { ...product, variants: [
      { id: 'a', attributes: { RAM: '8GB' }, stock: 0 },
      { id: 'b', attributes: { RAM: '8GB' }, stock: 4 },
    ] }
    expect(matchVariant(publicVariants(p), { RAM: '8GB' })?.id).toBe('b')
  })

  it('variantView overrides price/stock/sku without mutating product', () => {
    const vs = publicVariants(product)
    const view = variantView(product, vs[1])
    expect(view.price).toBe(1800)
    expect(view.stock).toBe(0)
    expect(view.sku).toBe('RAM-16')
    expect(product.price).toBe(1000)
    expect(variantView(product, null).price).toBe(1000)
  })

  it('normalizeVariant handles malformed input', () => {
    expect(normalizeVariant(null, 0)).toBeNull()
    expect(normalizeVariant('x', 0)).toBeNull()
    const v = normalizeVariant({ price: 'abc', stock: 'x' }, 0)!
    expect(v.price).toBeUndefined()
    expect(v.stock).toBeUndefined()
    expect(v.id).toBe('variant-1')
  })

  it('hides draft and archived variants from the storefront', () => {
    const p = { ...product, variants: [
      ...product.variants,
      { id: 'v4', sku: 'RAM-DRAFT', attributes: { RAM: '32GB' }, status: 'draft' },
      { id: 'v5', sku: 'RAM-OLD', attributes: { RAM: '64GB' }, status: 'archived' },
    ] }
    const vs = publicVariants(p)
    expect(vs.map((v) => v.id)).not.toContain('v4')
    expect(vs.map((v) => v.id)).not.toContain('v5')
    expect(variantDimensions(vs)).not.toContain('64GB')
  })

  it('sanitizeVariants rejects duplicate SKUs case-insensitively', () => {
    const bad = sanitizeVariants([
      { sku: 'ABC-1', label: 'a' },
      { sku: 'abc-1', label: 'b' },
    ])
    expect(bad.ok).toBe(false)
    const good = sanitizeVariants([
      { sku: 'ABC-1', label: 'a' },
      { sku: 'ABC-2', label: 'b' },
      { label: 'no sku' },
    ])
    expect(good.ok).toBe(true)
    if (good.ok) expect(good.variants).toHaveLength(3)
    expect(sanitizeVariants('nope').ok).toBe(false)
  })
})
