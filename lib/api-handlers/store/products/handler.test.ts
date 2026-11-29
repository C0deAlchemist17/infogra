import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { GET } from './handler'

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

  it('does not cap the default catalog results at 100,000 EGP', async () => {
    const result = await getProducts('sort=price-high&limit=1')

    expect(Number(result.products[0].price)).toBeGreaterThan(100000)
  }, 20000)
})
