// Central pricing policy — single source of truth for all clients
// (website, mobile app, AI assistant, PC builder, cart, WhatsApp).
//
// Approved adjustment: KIMO_PRICE_RULES_V1
// Final selling price is ALWAYS derived from the authoritative
// Kimo Store source price, never from a previously adjusted price.
//
//   New product,  sourcePrice > 100 EGP : display = sourcePrice + 100
//   New product,  sourcePrice < 100 EGP : display = sourcePrice + 50
//   New product,  sourcePrice = 100 EGP : manual review, no auto price
//   Used product (any price)           : display = roundHalfUp(sourcePrice * 1.05)
//
// Used rules take priority over New rules. Re-running any
// migration/sync must never compound the adjustment.

import { getProductCondition, normalizeConditionLabel } from '../store/product-condition'

export const PRICE_RULES_VERSION = 'KIMO_PRICE_RULES_V1'
export const USED_PRICE_MULTIPLIER = 1.05
export const NEW_FIXED_THRESHOLD = 100
export const NEW_FIXED_ABOVE = 100
export const NEW_FIXED_BELOW = 50

/** Mapper-compatible pricing config implementing the approved policy. */
export const APPROVED_PRICING = { mode: 'unchanged' as const, value: 0 }

export function roundMoney(n: number): number {
  return Math.round(n * 100) / 100
}

/** Round half-up to the nearest whole EGP (display price). */
export function roundHalfUp(n: number): number {
  return Math.floor(n + 0.5)
}

const USED_CONDITIONS = new Set(['used', 'refurbished', 'open box', 'second hand', 'pre owned', 'pre-owned'])

/** True when the product must use the Used (×1.05) pricing rule. */
export function isUsedPriceCondition(condition: unknown): boolean {
  if (typeof condition !== 'string') return false
  return USED_CONDITIONS.has(normalizeConditionLabel(condition))
}

export type PriceRuleResult =
  | {
      status: 'ok'
      rule: 'new-plus-100' | 'new-plus-50' | 'used-5pct'
      sourcePrice: number
      adjustment: number
      usedMarkup: number
      exactPrice: number
      displayPrice: number
    }
  | {
      status: 'review'
      reason: 'missing-source-price' | 'invalid-source-price' | 'unknown-condition' | 'new-exactly-100'
      sourcePrice?: number
    }

/**
 * Apply the Kimo pricing rules to an authoritative source price.
 * Pure function — always computed from sourcePrice, so repeated
 * calls are idempotent and can never compound markups.
 */
export function applyKimoPriceRule(sourcePrice: unknown, condition: unknown): PriceRuleResult {
  if (typeof sourcePrice !== 'number' || !isFinite(sourcePrice) || sourcePrice <= 0) {
    return { status: 'review', reason: 'missing-source-price' }
  }

  const effectiveCondition = typeof condition === 'string' ? getProductCondition({ condition, name: '' }) : ''
  const used = isUsedPriceCondition(effectiveCondition) || isUsedPriceCondition(condition)

  if (used) {
    const exactPrice = roundMoney(sourcePrice * USED_PRICE_MULTIPLIER)
    return {
      status: 'ok',
      rule: 'used-5pct',
      sourcePrice,
      adjustment: 0,
      usedMarkup: USED_PRICE_MULTIPLIER,
      exactPrice,
      displayPrice: roundHalfUp(exactPrice),
    }
  }

  if (effectiveCondition !== 'new' && effectiveCondition !== '') {
    return { status: 'review', reason: 'unknown-condition', sourcePrice }
  }

  if (sourcePrice === NEW_FIXED_THRESHOLD) {
    return { status: 'review', reason: 'new-exactly-100', sourcePrice }
  }
  if (sourcePrice > NEW_FIXED_THRESHOLD) {
    return {
      status: 'ok',
      rule: 'new-plus-100',
      sourcePrice,
      adjustment: NEW_FIXED_ABOVE,
      usedMarkup: 1,
      exactPrice: sourcePrice + NEW_FIXED_ABOVE,
      displayPrice: sourcePrice + NEW_FIXED_ABOVE,
    }
  }
  return {
    status: 'ok',
    rule: 'new-plus-50',
    sourcePrice,
    adjustment: NEW_FIXED_BELOW,
    usedMarkup: 1,
    exactPrice: sourcePrice + NEW_FIXED_BELOW,
    displayPrice: sourcePrice + NEW_FIXED_BELOW,
  }
}

export interface PricePolicyFields {
  priceBeforeUplift?: number
  originalPriceBeforeUplift?: number
  priceUplift?: { version: string; appliedAt: string; factor: number }
  priceCalculation?: Record<string, unknown>
  priceReview?: string | null
}

/**
 * Enforce the approved Kimo price policy on a product record.
 * Returns the product with price/originalPrice derived from
 * sourceMetadata.sourcePrice when available. Idempotent:
 * products already carrying the current version and correct
 * price are returned unchanged. Products with syncPrice === false
 * (manual override), missing source prices, or prices requiring
 * manual review are flagged via `priceReview`.
 */
export function enforcePricePolicy<T extends {
  price?: number | null
  originalPrice?: number | null
  condition?: unknown
  name?: unknown
  syncPrice?: boolean
  sourceMetadata?: { sourcePrice?: number; sourceOriginalPrice?: number }
} & PricePolicyFields>(product: T): T {
  if (product.syncPrice === false) return product
  const srcPrice = product.sourceMetadata?.sourcePrice
  const condition = getProductCondition({ condition: product.condition, name: product.name })
  const result = applyKimoPriceRule(srcPrice, condition === '' ? product.condition : condition)

  const srcOrig = product.sourceMetadata?.sourceOriginalPrice
  const origBase =
    typeof srcOrig === 'number' && srcOrig > 0
      ? srcOrig
      : typeof product.originalPriceBeforeUplift === 'number' && product.originalPriceBeforeUplift > 0
        ? product.originalPriceBeforeUplift
        : undefined

  const audit = {
    version: PRICE_RULES_VERSION,
    calculatedAt: new Date().toISOString(),
    ...(result.status === 'ok'
      ? {
          rule: result.rule,
          sourcePrice: result.sourcePrice,
          adjustment: result.adjustment,
          usedMarkup: result.usedMarkup,
          exactPrice: result.exactPrice,
          displayPrice: result.displayPrice,
        }
      : { rule: 'manual-review', reason: result.reason, sourcePrice: result.sourcePrice ?? null }),
  }

  if (result.status === 'review') {
    return {
      ...product,
      priceBeforeUplift: typeof srcPrice === 'number' ? srcPrice : product.priceBeforeUplift,
      originalPriceBeforeUplift: origBase ?? product.originalPriceBeforeUplift,
      price: null,
      originalPrice: null,
      priceReview: result.reason,
      priceCalculation: audit,
    }
  }

  const expectedOrig = origBase !== undefined
    ? (isUsedPriceCondition(condition) || isUsedPriceCondition(product.condition)
        ? roundHalfUp(roundMoney(origBase * USED_PRICE_MULTIPLIER))
        : origBase > NEW_FIXED_THRESHOLD ? origBase + NEW_FIXED_ABOVE : origBase + NEW_FIXED_BELOW)
    : product.originalPrice

  const alreadyCorrect =
    product.priceUplift?.version === PRICE_RULES_VERSION &&
    product.price === result.displayPrice &&
    (product.originalPrice === undefined || product.originalPrice === expectedOrig) &&
    !product.priceReview

  if (alreadyCorrect) return product

  return {
    ...product,
    priceBeforeUplift: result.sourcePrice,
    originalPriceBeforeUplift: origBase ?? product.originalPriceBeforeUplift,
    price: result.displayPrice,
    ...(typeof product.originalPrice === 'number' || expectedOrig !== undefined
      ? { originalPrice: (expectedOrig ?? result.displayPrice) as number }
      : {}),
    priceReview: null,
    priceUplift: { version: PRICE_RULES_VERSION, appliedAt: audit.calculatedAt as string, factor: result.usedMarkup },
    priceCalculation: audit,
  }
}
