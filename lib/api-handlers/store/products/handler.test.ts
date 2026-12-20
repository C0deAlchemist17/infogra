import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { GET } from './handler'
import { normalizedSpecValue } from '@/lib/catalog/normalize'

const catalog = require('../../../../data/storage/products.json').products as Array<{
  brand?: string
  condition?: string
  name?: string
  specifications?: Record<string, unknown>
}>

async function getProducts(query: string) {
  const response = await GET(new NextRequest(`http://localhost/api/store/products?${query}`))
  expect(response.status).toBe(200)
  return response.json()
}

describe('store product filters', () => {
  it('finds used products even when the catalog stores them as refurbished', async () => {
    const result = await getProducts('condition=used&limit=5')

    expect(result.pagination.total).toBeGreaterThan(700)
    expect(result.products).toHaveLength(5)
    expect(result.products.every((product: { condition: string }) => product.condition === 'used')).toBe(true)
    expect(result.facets.conditions.find((condition: { condition: string }) => condition.condition === 'used').count).toBeGreaterThan(700)
  })

  it('keeps refurbished products without used-name markers in the refurbished filter', async () => {
    const result = await getProducts('condition=refurbished&limit=10')

    expect(result.pagination.total).toBeGreaterThan(0)
    expect(result.products.every((product: { condition: string; name: string }) =>
      product.condition === 'refurbished' && !/\bused\b/i.test(product.name)
    )).toBe(true)
  })

  it('treats selected values in one specification facet as alternatives', async () => {
    // Use a facet the API actually emits (admin configs or legacy fallback) —
    // arbitrary spec keys are stripped server-side by design.
    const initial = await getProducts('limit=1')
    const specFacet = (initial.facets.specifications || []).find((f: any) => f.values?.length > 1)
    expect(specFacet).toBeDefined()
    const key = specFacet.key
    const [first, second] = specFacet.values.slice(0, 2).map((v: any) => v.value)

    const params = new URLSearchParams()
    params.append('facet', `${key}:${first}`)
    params.append('facet', `${key}:${second}`)
    params.set('limit', '60')

    const specLookup = (specs: Record<string, unknown> | undefined) => {
      if (!specs) return undefined
      if (specs[key] !== undefined) return specs[key]
      const lower = key.toLowerCase()
      const match = Object.keys(specs).find((k) => k.toLowerCase() === lower)
      return match === undefined ? undefined : specs[match]
    }
    const expectedCount = catalog.filter((product) => {
      const norm = normalizedSpecValue(key, specLookup(product.specifications))
      return norm !== null && [first, second].some((v) => norm.toLowerCase() === normalizedSpecValue(key, v)?.toLowerCase())
    }).length

    const result = await getProducts(params.toString())

    expect(result.pagination.total).toBe(expectedCount)
    expect(result.pagination.total).toBeGreaterThan(0)
    expect(result.products.every((product: { specifications: Record<string, unknown> }) => {
      const norm = normalizedSpecValue(key, specLookup(product.specifications))
      return norm !== null && [first, second].some((v) => norm.toLowerCase() === normalizedSpecValue(key, v)?.toLowerCase())
    })).toBe(true)
  })

  it('keeps alternate brand and condition options available while one is selected', async () => {
    const initial = await getProducts('limit=1')
    const [selectedBrand, alternateBrand] = initial.facets.brands.map((item: { brand: string }) => item.brand)
    expect(alternateBrand).toBeDefined()

    const selectedBrandResult = await getProducts(`brand=${encodeURIComponent(selectedBrand)}&limit=1`)
    const selectedConditionResult = await getProducts('condition=used&limit=1')
    expect(selectedBrandResult.facets.brands.some((item: { brand: string }) => item.brand === alternateBrand)).toBe(true)
    expect(selectedConditionResult.facets.conditions.some((item: { condition: string }) => item.condition !== 'used')).toBe(true)
  })

  it('rejects unsupported sort orders instead of silently returning catalog order', async () => {
    const response = await GET(new NextRequest('http://localhost/api/store/products?sort=unknown'))

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'Invalid sort order' })
  })

  it('does not cap the default catalog results at 100,000 EGP', async () => {
    const result = await getProducts('sort=price-high&limit=1')

    expect(Number(result.products[0].price)).toBeGreaterThan(100000)
  }, 20000)

  it('scopes results to a single department with correct totals', async () => {
    const typedCatalog = catalog as Array<{ department?: string }>
    for (const dept of ['computers', 'laptops', 'mobile']) {
      const expected = typedCatalog.filter((p) => p.department === dept).length
      const result = await getProducts(`department=${dept}&limit=5`)
      expect(result.pagination.total).toBe(expected)
      expect(result.products.length).toBeLessThanOrEqual(5)
      expect(result.products.every((p: { department?: string }) => p.department === dept)).toBe(true)
    }
  })

  it('never leaks products across departments', async () => {
    const computers = await getProducts('department=computers&limit=60')
    const laptops = await getProducts('department=laptops&limit=60')
    const mobile = await getProducts('department=mobile&limit=60')
    const computerIds = new Set(computers.products.map((p: { id: string }) => p.id))
    const laptopIds = new Set(laptops.products.map((p: { id: string }) => p.id))
    const mobileIds = new Set(mobile.products.map((p: { id: string }) => p.id))
    for (const id of Array.from(computerIds)) {
      expect(laptopIds.has(id)).toBe(false)
      expect(mobileIds.has(id)).toBe(false)
    }
    for (const id of Array.from(laptopIds)) expect(mobileIds.has(id)).toBe(false)
  })

  it('does not expose supplier pricing internals to customers', async () => {
    const result = await getProducts('department=computers&limit=3')
    for (const product of result.products) {
      expect(product.sourceMetadata).toBeUndefined()
      expect(product.priceBeforeUplift).toBeUndefined()
      expect(product.priceUplift).toBeUndefined()
      expect(product.priceCalculation).toBeUndefined()
    }
  })
})
