// Product variant helpers — genuine variants (RAM/storage/color configs) that
// share a parent listing but have their own SKU, price, stock and attributes.

export interface ProductVariant {
  id: string
  sku?: string
  label?: string
  attributes?: Record<string, string>
  price?: number
  originalPrice?: number
  stock?: number
  condition?: string
  images?: string[]
  available?: boolean
}

const VARIANT_INTERNAL_FIELDS = [
  'supplier', 'supplierId', 'costPrice', 'sourceMetadata',
  'priceCalculation', 'priceReview', 'syncPrice',
] as const

export function normalizeVariant(raw: any, index: number): ProductVariant | null {
  if (!raw || typeof raw !== 'object') return null
  const attributes = raw.attributes && typeof raw.attributes === 'object' && !Array.isArray(raw.attributes)
    ? Object.fromEntries(Object.entries(raw.attributes).map(([k, v]) => [String(k), String(v)]))
    : undefined
  const variant: ProductVariant = {
    id: String(raw.id || raw.sku || `variant-${index + 1}`),
    sku: raw.sku ? String(raw.sku) : undefined,
    label: raw.label ? String(raw.label) : undefined,
    attributes,
    price: raw.price === undefined || raw.price === null ? undefined : Number(raw.price),
    originalPrice: raw.originalPrice === undefined || raw.originalPrice === null ? undefined : Number(raw.originalPrice),
    stock: raw.stock === undefined || raw.stock === null ? undefined : Number(raw.stock),
    condition: raw.condition ? String(raw.condition) : undefined,
    images: Array.isArray(raw.images) ? raw.images.map(String).filter(Boolean) : undefined,
    available: raw.available === undefined ? undefined : Boolean(raw.available),
  }
  if (variant.price !== undefined && !Number.isFinite(variant.price)) variant.price = undefined
  if (variant.stock !== undefined && !Number.isFinite(variant.stock)) variant.stock = undefined
  return variant
}

export function publicVariants(product: any): ProductVariant[] {
  if (!Array.isArray(product?.variants)) return []
  return product.variants
    .map((v: any, i: number) => normalizeVariant(v, i))
    .filter((v: ProductVariant | null): v is ProductVariant => v !== null)
    .map((v: ProductVariant) => {
      const copy: Record<string, any> = { ...v }
      for (const field of VARIANT_INTERNAL_FIELDS) delete copy[field]
      return copy as ProductVariant
    })
}

// Attribute dimensions shared across variants (e.g. RAM, Storage, Color).
export function variantDimensions(variants: ProductVariant[]): string[] {
  const dims = new Set<string>()
  for (const v of variants) {
    for (const key of Object.keys(v.attributes || {})) dims.add(key)
  }
  // Only show dimensions that actually differentiate variants.
  return Array.from(dims).filter((dim) => {
    const values = new Set(variants.map((v) => v.attributes?.[dim]).filter(Boolean))
    return values.size > 1
  })
}

// Find the variant matching every selected dimension value.
export function matchVariant(variants: ProductVariant[], selected: Record<string, string>): ProductVariant | null {
  const matches = variants.filter((v) =>
    Object.entries(selected).every(([dim, val]) => v.attributes?.[dim] === val))
  if (matches.length === 0) return null
  return matches.find((v) => v.available !== false && (v.stock === undefined || v.stock > 0)) || matches[0]
}

// Effective sellable view of a product under a chosen variant.
export function variantView(product: any, variant: ProductVariant | null) {
  if (!variant) return product
  return {
    ...product,
    price: variant.price ?? product.price,
    originalPrice: variant.originalPrice ?? product.originalPrice,
    stock: variant.stock ?? product.stock,
    sku: variant.sku ?? product.sku,
    condition: variant.condition ?? product.condition,
    images: variant.images?.length ? variant.images : product.images,
  }
}
