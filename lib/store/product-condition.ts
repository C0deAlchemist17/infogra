export interface ProductConditionSource {
  condition?: unknown
  name?: unknown
}

export function normalizeConditionLabel(condition: string) {
  return condition.trim().toLowerCase().replace(/[_-]+/g, ' ')
}

export function getProductCondition(product: ProductConditionSource) {
  const name = typeof product.name === 'string' ? product.name : ''
  if (/\b(?:used|second[\s-]?hand|pre[\s-]?owned)\b|مستعمل(?:ة)?/i.test(name)) return 'used'

  const condition = typeof product.condition === 'string'
    ? normalizeConditionLabel(product.condition)
    : ''
  if (condition === 'second hand' || condition === 'pre owned') return 'used'
  return condition
}
