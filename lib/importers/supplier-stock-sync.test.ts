import { describe, expect, it } from 'vitest'
import { getKimoAvailability, getSupplierSlug, reconcileSupplierAvailability } from '../../scripts/sync-supplier-stock.mjs'

type TestProduct = {
  stock: number
  status?: string
  sourceMetadata: {
    source: string
    sourceUrl: string
    availabilityStatus?: string
    availabilityCheckedAt?: string
  }
}

describe('Kimo availability sync', () => {
  it('extracts Kimo slugs and rejects other supplier URLs', () => {
    expect(getSupplierSlug('https://kimostore.net/products/phone-case', 'Kimo Store')).toBe('phone-case')
    expect(() => getSupplierSlug('https://elhamdstore.com/product/phone-case/', 'Elhamd Store')).toThrow()
    expect(() => getSupplierSlug('https://example.com/product/phone-case', 'Kimo Store')).toThrow()
  })

  it('uses any available Kimo variant and validates supplier status values', () => {
    expect(getKimoAvailability([{ available: false }, { available: true }])).toBe(true)
    expect(getKimoAvailability([{ available: false }])).toBe(false)
    expect(() => getKimoAvailability([{ available: 'yes' }])).toThrow()
  })

  it('marks listed Kimo products distinctly while preserving positive quantities', () => {
    const products: TestProduct[] = [
      { stock: 100, sourceMetadata: { source: 'Kimo Store', sourceUrl: 'https://kimostore.net/products/in-stock' } },
      { stock: 100, sourceMetadata: { source: 'Kimo Store', sourceUrl: 'https://kimostore.net/products/out-of-stock' } },
    ]

    const totals = reconcileSupplierAvailability(products, {
      'Kimo Store': new Map([['in-stock', true], ['out-of-stock', false]]),
    }, '2025-01-01T00:00:00.000Z')

    expect(products.map((product) => product.stock)).toEqual([100, 0])
    expect(products.map((product) => product.sourceMetadata.availabilityStatus)).toEqual(['in-stock', 'out-of-stock'])
    expect(products[0].status).toBe('active')
    expect(products[1].status).toBe('out-of-stock')
    expect(products.map((product) => product.sourceMetadata.availabilityCheckedAt)).toEqual(Array(2).fill('2025-01-01T00:00:00.000Z'))
    expect(totals['Kimo Store']).toMatchObject({ localProducts: 2, matched: 2, inStock: 1, outOfStock: 1, notListed: 0 })
  })
})
