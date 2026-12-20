// Fields that must never reach the browser: supplier identity, source
// URLs, and internal price-calculation audit data.
const INTERNAL_FIELDS = [
  'sourceMetadata',
  'priceBeforeUplift',
  'originalPriceBeforeUplift',
  'priceUplift',
  'priceCalculation',
  'priceReview',
  'departmentReview',
  'syncPrice',
  'supplier',
  'supplierId',
  'costPrice',
] as const

export function toPublicProduct<T extends Record<string, any>>(product: T): Omit<T, (typeof INTERNAL_FIELDS)[number]> {
  const copy: Record<string, any> = { ...product }
  for (const field of INTERNAL_FIELDS) delete copy[field]
  return copy as Omit<T, (typeof INTERNAL_FIELDS)[number]>
}
