import { describe, expect, it } from 'vitest'
import { buildReconciledCatalog, inferCategory, mapKimoProduct } from './reconcile-kimo-catalog.mjs'

describe('Kimo catalog reconciliation', () => {
  it('maps broad Kimo product types to the appropriate storefront categories', () => {
    expect(inferCategory({ product_type: 'PORTABLE SPEAKER', title: 'Bluetooth Speaker' })).toBe('speakers')
    expect(inferCategory({ product_type: 'PHONE SCREEN PROTECTOR', title: 'Phone Screen Protector' })).toBe('accessories')
    expect(inferCategory({ product_type: 'MOBILE PHONE', title: 'Smartphone' })).toBe('phones')
    expect(inferCategory({ product_type: 'SURVEILLANCE CAMERAS', title: 'CCTV Camera' })).toBe('security-systems')
    expect(inferCategory({ product_type: 'USED LAPTOP', title: 'Used Laptop' })).toBe('laptops')
    expect(inferCategory({ product_type: 'MONITOR CABLE', title: 'HDMI Monitor Cable' })).toBe('accessories')
    expect(inferCategory({ product_type: 'MOUSE', title: 'Wireless Mouse' })).toBe('mice')
    expect(inferCategory({ product_type: 'LAPTOP BAG', title: 'Laptop Bag' })).toBe('accessories')
  })

  it('uses the lowest available variant price and applies KIMO_PRICE_RULES_V1 (+100 for new >100 EGP)', () => {
    const product = mapKimoProduct({
      handle: 'variant-product',
      title: 'Variant Product',
      vendor: 'Example',
      product_type: 'MOUSE',
      variants: [
        { price: '550.00', compare_at_price: '600.00', available: true, sku: 'A' },
        { price: '500.00', compare_at_price: '575.00', available: true, sku: 'B' },
        { price: '400.00', compare_at_price: null, available: false, sku: 'C' },
      ],
      images: [{ src: '/cdn/shop/files/product.jpg' }],
      body_html: '<p>Wireless mouse</p>',
    }, undefined, [], '2025-01-01T00:00:00.000Z')

    expect(product.price).toBe(600)
    expect(product.originalPrice).toBe(600)
    expect(product.priceCalculation.rule).toBe('new-plus-100')
    expect(product.sourceMetadata.sourcePrice).toBe(500)
    expect(product.sku).toBe('B')
    expect(product.stock).toBe(100)
    expect(product.status).toBe('active')
    expect(product.images).toEqual(['https://kimostore.net/cdn/shop/files/product.jpg'])
  })

  it('replaces non-Kimo records and rebuilds exact category and brand metadata', () => {
    const currentCatalog = {
      products: [
        { id: 'old', sourceMetadata: { source: 'Kimo Store', sourceProductId: 'old' } },
        { id: 'elhamd', sourceMetadata: { source: 'Elhamd Store' } },
      ],
      categories: [],
      brands: [],
      metadata: {},
    }
    const remoteProducts = [{
      handle: 'new-product',
      title: 'New Product',
      vendor: 'Example',
      product_type: 'SPEAKER',
      variants: [{ price: '100.00', available: false, sku: 'N1' }],
      images: [{ src: '/image.jpg' }],
      body_html: '',
    }]
    const result = buildReconciledCatalog(currentCatalog, remoteProducts, '2025-01-01T00:00:00.000Z')

    expect(result.products).toHaveLength(1)
    expect(result.products[0].sourceMetadata.source).toBe('Kimo Store')
    expect(result.products[0].price).toBeNull()
    expect(result.products[0].priceReview).toBe('new-exactly-100')
    expect(result.products[0].stock).toBe(0)
    expect(result.categories).toMatchObject([{ id: 'speakers', productCount: 1 }])
    expect(result.brands).toMatchObject([{ name: 'Example' }])
  })
})
