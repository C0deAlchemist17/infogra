import { describe, it, expect } from 'vitest'
import { applyKimoPriceRule, enforcePricePolicy, isUsedPriceCondition, PRICE_RULES_VERSION } from './policy'

describe('KIMO_PRICE_RULES_V1 — spec test table', () => {
  it('new product above 100 EGP → +100', () => {
    expect(applyKimoPriceRule(4299, 'new')).toMatchObject({ status: 'ok', displayPrice: 4399, rule: 'new-plus-100' })
    expect(applyKimoPriceRule(150, 'new')).toMatchObject({ displayPrice: 250 })
    expect(applyKimoPriceRule(101, 'new')).toMatchObject({ displayPrice: 201 })
  })

  it('new product below 100 EGP → +50', () => {
    expect(applyKimoPriceRule(99, 'new')).toMatchObject({ displayPrice: 149, rule: 'new-plus-50' })
    expect(applyKimoPriceRule(75, 'new')).toMatchObject({ displayPrice: 125 })
    expect(applyKimoPriceRule(50, 'new')).toMatchObject({ displayPrice: 100 })
    expect(applyKimoPriceRule(1, 'new')).toMatchObject({ displayPrice: 51 })
  })

  it('new product exactly 100 EGP → manual review', () => {
    const r = applyKimoPriceRule(100, 'new')
    expect(r.status).toBe('review')
    if (r.status === 'review') expect(r.reason).toBe('new-exactly-100')
  })

  it('used product → ×1.05 round-half-up display, exact preserved', () => {
    expect(applyKimoPriceRule(1000, 'used')).toMatchObject({ displayPrice: 1050, rule: 'used-5pct', exactPrice: 1050 })
    expect(applyKimoPriceRule(475, 'used')).toMatchObject({ displayPrice: 499, exactPrice: 498.75 })
    expect(applyKimoPriceRule(200, 'used')).toMatchObject({ displayPrice: 210 })
    expect(applyKimoPriceRule(100, 'used')).toMatchObject({ displayPrice: 105 })
    expect(applyKimoPriceRule(50, 'used')).toMatchObject({ displayPrice: 53, exactPrice: 52.5 })
  })

  it('used rule covers refurbished / open box / used-in-name', () => {
    expect(applyKimoPriceRule(1000, 'refurbished').status).toBe('ok')
    expect(applyKimoPriceRule(1000, 'open box').status).toBe('ok')
    expect(isUsedPriceCondition('Refurbished')).toBe(true)
    expect(isUsedPriceCondition('Open Box')).toBe(true)
    const r = applyKimoPriceRule(20000, 'used')
    expect(r.status === 'ok' && r.displayPrice).toBe(21000)
  })

  it('used products NEVER get the fixed addition', () => {
    const r = applyKimoPriceRule(100, 'used')
    expect(r.status === 'ok' && r.rule).toBe('used-5pct')
    expect(r.status === 'ok' && r.adjustment).toBe(0)
  })

  it('missing / invalid source price → review, never invented', () => {
    expect(applyKimoPriceRule(undefined, 'new').status).toBe('review')
    expect(applyKimoPriceRule(0, 'new').status).toBe('review')
    expect(applyKimoPriceRule(-5, 'new').status).toBe('review')
    expect(applyKimoPriceRule(NaN, 'new').status).toBe('review')
  })

  it('unknown non-new condition → review', () => {
    const r = applyKimoPriceRule(500, 'refurb' as any)
    expect(r.status).toBe('review')
  })
})

describe('enforcePricePolicy — idempotency', () => {
  const base = {
    id: 'p1',
    name: 'Test Laptop',
    condition: 'new',
    price: 0,
    originalPrice: 0,
    syncPrice: true,
    sourceMetadata: { sourcePrice: 4299, sourceOriginalPrice: 4299 },
  }

  it('computes from sourcePrice, not previous price', () => {
    const once = enforcePricePolicy({ ...base, price: 999999 }) as any
    expect(once.price).toBe(4399)
    expect(once.priceUplift.version).toBe(PRICE_RULES_VERSION)
    const twice = enforcePricePolicy(once) as any
    expect(twice.price).toBe(4399)
    const thrice = enforcePricePolicy(twice) as any
    expect(thrice.price).toBe(4399)
  })

  it('recalculates correctly when source price changes', () => {
    const p = enforcePricePolicy({ ...base }) as any
    expect(p.price).toBe(4399)
    const updated = enforcePricePolicy({ ...p, sourceMetadata: { sourcePrice: 5000 } }) as any
    expect(updated.price).toBe(5100)
  })

  it('condition change switches rule (new→used)', () => {
    const p = enforcePricePolicy({ ...base }) as any
    expect(p.price).toBe(4399)
    const used = enforcePricePolicy({ ...p, condition: 'used' }) as any
    expect(used.price).toBe(4514) // 4299*1.05 = 4513.95 → 4514
    expect(used.priceCalculation.rule).toBe('used-5pct')
  })

  it('new @100 flags review and keeps no invented price', () => {
    const p = enforcePricePolicy({ ...base, sourceMetadata: { sourcePrice: 100 } }) as any
    expect(p.priceReview).toBe('new-exactly-100')
    expect(p.priceCalculation.rule).toBe('manual-review')
  })

  it('syncPrice=false manual override untouched', () => {
    const p = { ...base, syncPrice: false, price: 12345 }
    expect(enforcePricePolicy(p).price).toBe(12345)
  })

  it('used product display rounds half-up (475 → 499)', () => {
    const p = enforcePricePolicy({ ...base, condition: 'used', sourceMetadata: { sourcePrice: 475 } }) as any
    expect(p.price).toBe(499)
    expect(p.priceCalculation.exactPrice).toBe(498.75)
  })
})
