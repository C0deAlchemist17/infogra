/**
 * Unified Filtering Engine for INFOGRA Store
 * Single authoritative implementation for all product filtering
 * Used by both frontend and backend to ensure consistent results
 */

import { Product } from '@/types/store'

/**
 * Filter state shared between frontend and backend
 */
export interface FilterState {
  category?: string
  brands?: string[]
  search?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  sortBy?: string
  page?: number
  limit?: number
  facets?: Record<string, string[]>  // key: [value1, value2, ...]
}

/**
 * Filter result
 */
export interface FilterResult {
  products: Product[]
  total: number
  page: number
  limit: number
  totalPages: number
  facets: {
    brands: { brand: string; count: number }[]
    categories: { category: string; count: number }[]
    specifications: { key: string; values: { value: string; count: number }[] }[]
  }
}

/**
 * Check if a product matches all filter criteria
 */
export function productMatchesFilters(
  product: Product,
  filters: FilterState
): boolean {
  // Category filter
  if (filters.category && filters.category !== 'all' && filters.category !== '') {
    if (product.category?.toLowerCase() !== filters.category.toLowerCase()) {
      return false
    }
  }

  // Brand filter (OR within brand, AND with other filters)
  if (filters.brands && filters.brands.length > 0) {
    if (!filters.brands.includes(product.brand || '')) {
      return false
    }
  }

  // Search filter
  if (filters.search && filters.search.trim() !== '') {
    const search = filters.search.toLowerCase().trim()
    const haystack = [
      product.name,
      product.brand,
      product.sku,
      product.description,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    if (!haystack.includes(search)) {
      return false
    }
  }

  // Price range
  if (filters.minPrice !== undefined && filters.minPrice > 0) {
    if ((product.price || 0) < filters.minPrice) return false
  }
  if (filters.maxPrice !== undefined && filters.maxPrice < 999999) {
    if ((product.price || 0) > filters.maxPrice) return false
  }

  // Stock filter
  if (filters.inStock === true && (product.stock || 0) <= 0) {
    return false
  }

  // Facet filters (specifications) - AND within and across facets
  // Within a facet, multiple values = OR
  // Across facets = AND
  if (filters.facets) {
    for (const [key, values] of Object.entries(filters.facets)) {
      if (!values || values.length === 0) continue
      
      const specValue = product.specifications?.[key]
      if (!specValue) return false
      
      // Within a facet, match any of the selected values (OR)
      const matches = values.some((v) => 
        specValue.toLowerCase() === v.toLowerCase()
      )
      if (!matches) return false
    }
  }

  return true
}

/**
 * Apply filters to a product list and return paginated results with facets
 */
export function applyFilters(
  products: Product[],
  filters: FilterState
): FilterResult {
  const page = filters.page || 1
  const limit = Math.min(filters.limit || 24, 60)
  
  // Filter products
  const filtered = products.filter((p) => productMatchesFilters(p, filters))
  
  // Sort
  const sortBy = filters.sortBy || 'default'
  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return (a.price || 0) - (b.price || 0)
      case 'price-high':
        return (b.price || 0) - (a.price || 0)
      case 'name-asc':
        return String(a.name).localeCompare(String(b.name))
      case 'name-desc':
        return String(b.name).localeCompare(String(a.name))
      case 'newest':
        return String(b.createdAt || b.sourceMetadata?.lastSynced || '')
          .localeCompare(String(a.createdAt || a.sourceMetadata?.lastSynced || ''))
      case 'default':
      default:
        // Default: in-stock first, then by stock level
        return Number((b.stock || 0) > 0) - Number((a.stock || 0) > 0)
    }
  })
  
  // Paginate
  const total = sorted.length
  const totalPages = Math.ceil(total / limit)
  const safePage = Math.min(Math.max(page, 1), Math.max(totalPages, 1))
  const start = (safePage - 1) * limit
  const paginated = sorted.slice(start, start + limit)
  
  // Build facets from the full filtered set (not just current page)
  const facets = buildFacets(filtered)
  
  return {
    products: paginated,
    total,
    page: safePage,
    limit,
    totalPages,
    facets,
  }
}

/**
 * Build facet data from filtered products
 */
function buildFacets(products: Product[]): FilterResult['facets'] {
  // Brand counts
  const brandCounts = new Map<string, number>()
  for (const product of products) {
    const brand = product.brand
    if (brand && brand !== 'Unknown') {
      brandCounts.set(brand, (brandCounts.get(brand) || 0) + 1)
    }
  }
  const brands = Array.from(brandCounts.entries())
    .map(([brand, count]) => ({ brand, count }))
    .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand))

  // Category counts
  const categoryCounts = new Map<string, number>()
  for (const product of products) {
    const cat = product.category
    if (cat) {
      categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1)
    }
  }
  const categories = Array.from(categoryCounts.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category))

  // Specification facets
  const specKeys = new Set<string>()
  for (const product of products) {
    const specs = product.specifications || {}
    for (const key of Object.keys(specs)) {
      specKeys.add(key)
    }
  }

  const specifications = Array.from(specKeys)
    .map((key) => ({
      key,
      values: getFacetValues(products, key),
    }))
    .filter((facet) => facet.values.length > 0)
    .sort((a, b) => b.values.length - a.values.length)
    .slice(0, 10)

  return { brands, categories, specifications }
}

/**
 * Get facet values for a specification key
 */
function getFacetValues(
  products: Product[],
  key: string
): { value: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const product of products) {
    const value = product.specifications?.[key]
    if (value && value.trim() !== '') {
      const trimmed = value.trim()
      counts.set(trimmed, (counts.get(trimmed) || 0) + 1)
    }
  }
  return Array.from(counts.entries())
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
}

/**
 * Convert URLSearchParams to FilterState
 */
export function searchParamsToFilterState(
  params: URLSearchParams
): FilterState {
  const brands = params.getAll('brand').filter((b) => b && b !== 'all')
  
  // Parse facet parameters (key:value format)
  const facets: Record<string, string[]> = {}
  params.getAll('facet').forEach((entry) => {
    const separator = entry.indexOf(':')
    if (separator < 1) return
    const key = entry.slice(0, separator)
    const value = entry.slice(separator + 1)
    if (!facets[key]) facets[key] = []
    facets[key].push(value)
  })

  return {
    category: params.get('category') || undefined,
    brands: brands.length > 0 ? brands : undefined,
    search: params.get('search') || undefined,
    minPrice: params.get('minPrice') ? Number(params.get('minPrice')) : undefined,
    maxPrice: params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined,
    inStock: params.get('inStock') === 'true' ? true : undefined,
    sortBy: params.get('sort') || undefined,
    page: params.get('page') ? Number(params.get('page')) : undefined,
    limit: params.get('limit') ? Number(params.get('limit')) : undefined,
    facets: Object.keys(facets).length > 0 ? facets : undefined,
  }
}

/**
 * Convert FilterState to URLSearchParams
 */
export function filterStateToSearchParams(
  filters: FilterState
): URLSearchParams {
  const params = new URLSearchParams()
  
  if (filters.category && filters.category !== 'all') {
    params.set('category', filters.category)
  }
  if (filters.brands) {
    filters.brands.forEach((brand) => params.append('brand', brand))
  }
  if (filters.search) {
    params.set('search', filters.search)
  }
  if (filters.minPrice !== undefined && filters.minPrice > 0) {
    params.set('minPrice', String(filters.minPrice))
  }
  if (filters.maxPrice !== undefined && filters.maxPrice < 999999) {
    params.set('maxPrice', String(filters.maxPrice))
  }
  if (filters.inStock === true) {
    params.set('inStock', 'true')
  }
  if (filters.sortBy && filters.sortBy !== 'default') {
    params.set('sort', filters.sortBy)
  }
  if (filters.page && filters.page > 1) {
    params.set('page', String(filters.page))
  }
  if (filters.facets) {
    for (const [key, values] of Object.entries(filters.facets)) {
      values.forEach((value) => params.append('facet', `${key}:${value}`))
    }
  }
  
  return params
}

/**
 * Validate that filter results are correct
 * Used by tests to ensure filtering works properly
 */
export function validateFilterResults(
  products: Product[],
  filters: FilterState,
  result: FilterResult
): { valid: boolean; errors: string[] } {
  const errors: string[] = []
  
  // Check that all returned products match filters
  for (const product of result.products) {
    if (!productMatchesFilters(product, filters)) {
      errors.push(`Product ${product.id} (${product.name}) does not match filters`)
    }
  }
  
  // Check total count matches
  const expectedTotal = products.filter((p) => productMatchesFilters(p, filters)).length
  if (result.total !== expectedTotal) {
    errors.push(`Total count mismatch: expected ${expectedTotal}, got ${result.total}`)
  }
  
  // Check pagination
  if (result.page < 1) errors.push('Page must be >= 1')
  if (result.limit < 1) errors.push('Limit must be >= 1')
  if (result.totalPages < Math.ceil(result.total / result.limit)) {
    errors.push('totalPages is incorrect')
  }
  
  return {
    valid: errors.length === 0,
    errors,
  }
}