// Central pricing policy — single source of truth for all clients
// (website, mobile app, AI assistant, PC builder, cart, WhatsApp).
//
// Approved adjustment: INFOGRA_PRICE_UPLIFT_2_PERCENT_V1
// Final selling price is ALWAYS derived from the authoritative
// supplier/source price, never from a previously adjusted price:
//
//   finalPrice = round2(sourcePrice * PRICE_UPLIFT_FACTOR)
//
// Running any migration/sync repeatedly must never compound the factor.

export const PRICE_UPLIFT_VERSION = 'INFOGRA_PRICE_UPLIFT_2_PERCENT_V1'
export const PRICE_UPLIFT_FACTOR = 1.02

/** Mapper-compatible pricing config implementing the approved policy. */
export const APPROVED_PRICING = { mode: 'percentage' as const, value: 2 }

export function roundMoney(n: number): number {
  return Math.round(n * 100) / 100
}

/** Apply the approved uplift to an authoritative source price. */
export function applyPricePolicy(sourcePrice: number): number {
  if (typeof sourcePrice !== 'number' || !isFinite(sourcePrice) || sourcePrice <= 0) return sourcePrice
  return roundMoney(sourcePrice * PRICE_UPLIFT_FACTOR)
}

export interface PricePolicyFields {
  priceBeforeUplift?: number
  originalPriceBeforeUplift?: number
  priceUplift?: { version: string; appliedAt: string; factor: number }
}

/**
 * Enforce the approved price policy on a product record.
 * Returns the product with price/originalPrice derived from
 * sourceMetadata.sourcePrice when available. Idempotent:
 * products already carrying the approved version and correct
 * price are returned unchanged. Products with syncPrice === false
 * (manual override) or without a source price are untouched.
 */
export function enforcePricePolicy<T extends {
  price?: number
  originalPrice?: number
  syncPrice?: boolean
  sourceMetadata?: { sourcePrice?: number; sourceOriginalPrice?: number }
} & PricePolicyFields>(product: T): T {
  if (product.syncPrice === false) return product
  const srcPrice = product.sourceMetadata?.sourcePrice
  if (typeof srcPrice !== 'number' || !isFinite(srcPrice) || srcPrice <= 0) return product

  const expectedPrice = applyPricePolicy(srcPrice)
  const srcOrig = product.sourceMetadata?.sourceOriginalPrice
  const origBase =
    typeof srcOrig === 'number' && srcOrig > 0
      ? srcOrig
      : typeof product.originalPriceBeforeUplift === 'number' && product.originalPriceBeforeUplift > 0
        ? product.originalPriceBeforeUplift
        : typeof product.originalPrice === 'number' && product.originalPrice > 0 && product.priceUplift?.version !== PRICE_UPLIFT_VERSION
          ? product.originalPrice
          : undefined
  const expectedOrig = origBase !== undefined ? applyPricePolicy(origBase) : product.originalPrice

  const alreadyCorrect =
    product.priceUplift?.version === PRICE_UPLIFT_VERSION &&
    product.price === expectedPrice &&
    product.originalPrice === expectedOrig

  if (alreadyCorrect) return product

  return {
    ...product,
    priceBeforeUplift: srcPrice,
    originalPriceBeforeUplift: origBase ?? product.originalPriceBeforeUplift,
    price: expectedPrice,
    ...(typeof product.originalPrice === 'number' ? { originalPrice: expectedOrig as number } : {}),
    priceUplift: { version: PRICE_UPLIFT_VERSION, appliedAt: new Date().toISOString(), factor: PRICE_UPLIFT_FACTOR },
  }
}
