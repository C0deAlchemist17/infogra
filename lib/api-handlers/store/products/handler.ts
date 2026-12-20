import { NextRequest, NextResponse } from 'next/server'
import { getProductCondition, normalizeConditionLabel } from '@/lib/store/product-condition'
import { productSearchMatches } from '@/lib/store/product-search'
import { normalizedSpecValue } from '@/lib/catalog/normalize'
import { publicVariants } from '@/lib/store/variants'
import * as fs from 'fs'
import * as path from 'path'

const productData = require('../../../../data/storage/products.json')
let allProducts: any[] = productData.products

// ---- Admin-managed filter configs (authoritative when present) ----
interface FilterConfig {
  id: string; key: string; labelEn: string; labelAr?: string
  type?: string; departments?: string[]; categories?: string[]; values?: string[]
  displayOrder?: number; visible?: boolean; unit?: string
}
let filterConfigCache: { at: number; items: FilterConfig[] } | null = null
const FILTER_CACHE_MS = 60_000

function loadFilterConfigs(): FilterConfig[] {
  if (filterConfigCache && Date.now() - filterConfigCache.at < FILTER_CACHE_MS) return filterConfigCache.items
  try {
    const file = path.join(process.cwd(), 'data', 'storage', 'collections', 'filter-configs.json')
    if (!fs.existsSync(file)) { filterConfigCache = { at: Date.now(), items: [] }; return [] }
    const items = JSON.parse(fs.readFileSync(file, 'utf-8'))
    filterConfigCache = { at: Date.now(), items: Array.isArray(items) ? items : [] }
  } catch { filterConfigCache = { at: Date.now(), items: [] } }
  return filterConfigCache.items
}

function deptOf(product: any) { return product.department || 'other' }

function configAppliesToProduct(cfg: FilterConfig, product: any): boolean {
  const depts = cfg.departments?.length ? cfg.departments : ['computers', 'laptops', 'mobile', 'other']
  if (!depts.includes(deptOf(product))) return false
  if (cfg.categories?.length) {
    const cats = [normalizedCategory(product.category), ...(Array.isArray(product.categories) ? product.categories.map(normalizedCategory) : [])]
    if (!cfg.categories.some((c) => cats.includes(normalizedCategory(c)))) return false
  }
  return true
}

function configsForDepartment(department: string | null): FilterConfig[] {
  return loadFilterConfigs()
    .filter((c) => c.visible !== false && c.key?.trim())
    .filter((c) => !department || !c.departments?.length || c.departments.includes(department))
    .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999) || a.key.localeCompare(b.key))
}

function specValueMatches(key: string, rawValue: unknown, filterValue: string): boolean {
  const normalized = normalizedSpecValue(key, rawValue)
  if (normalized === null) return false
  return normalized.toLowerCase() === filterValue.toLowerCase()
    || normalizedSpecValue(key, filterValue)?.toLowerCase() === normalized.toLowerCase()
}

// First numeric component of a normalized spec value ("8GB" → 8, "15.6\"" → 15.6).
function numericSpecValue(key: string, rawValue: unknown): number | null {
  const normalized = normalizedSpecValue(key, rawValue)
  if (normalized === null) return null
  const match = String(normalized).match(/-?\d+(?:\.\d+)?/)
  return match ? Number(match[0]) : null
}

export function invalidateFilterConfigCache() {
  filterConfigCache = null
}

const VALID_DEPARTMENTS = new Set(['computers', 'laptops', 'mobile', 'other', 'review'])

// Drop facet params whose keys are not enabled configs for the requested
// department, so arbitrary client-supplied attribute names cannot steer queries.
export function sanitizeFacetParams(params: URLSearchParams): URLSearchParams {
  const configs = configsForDepartment(params.get('department'))
  if (configs.length === 0) return params
  const allowed = new Set(configs.map((c) => c.key.trim().toLowerCase()))
  const facets = params.getAll('facet')
  const out = new URLSearchParams(params)
  out.delete('facet')
  for (const entry of facets) {
    const sep = entry.indexOf(':')
    if (sep < 1) continue
    if (allowed.has(entry.slice(0, sep).trim().toLowerCase())) out.append('facet', entry)
  }
  const ranges = params.getAll('range')
  out.delete('range')
  for (const entry of ranges) {
    const sep = entry.indexOf(':')
    if (sep < 1) continue
    if (allowed.has(entry.slice(0, sep).trim().toLowerCase())) out.append('range', entry)
  }
  return out
}

function normalizedCategory(category: string) {
  return (category || '').trim().toLowerCase()
}

function normalizeImageUrl(url: string) {
  if (!url) return ''
  return url.replace(/^(https?:\/\/[^/]+)\/\/[^/]+\//, '$1/')
    .replace(/^(https?:\/\/[^/]+)\/\//, '$1/')
}

function getSpecificationValues(product: any) {
  if (!product?.specifications || typeof product.specifications !== 'object') return {}
  return product.specifications
}

// Spec keys vary in case across imports ("RAM" vs "Ram"); match case-insensitively.
function specLookup(specifications: Record<string, any>, key: string) {
  if (specifications[key] !== undefined) return specifications[key]
  const lower = key.toLowerCase()
  for (const k of Object.keys(specifications)) {
    if (k.toLowerCase() === lower) return specifications[k]
  }
  return undefined
}

export function matchesFilters(product: any, searchParams: URLSearchParams, skipFacet?: string) {
  const department = searchParams.get('department')
  if (department && deptOf(product) !== department) return false

  if (skipFacet !== 'category') {
    const categories = searchParams.getAll('category').filter((category) => normalizedCategory(category) !== 'all')
    const legacyCategory = searchParams.get('category')
    const selectedCategories = categories.length > 0
      ? categories.map(normalizedCategory)
      : legacyCategory && legacyCategory !== 'all'
        ? [normalizedCategory(legacyCategory)]
        : []
    if (selectedCategories.length > 0) {
      const productCategories = [
        normalizedCategory(product.category),
        ...(Array.isArray(product.categories) ? product.categories.map(normalizedCategory) : []),
      ]
      if (!selectedCategories.some((category) => productCategories.includes(category))) return false
    }
  }

  const brands = searchParams.getAll('brand')
  if (skipFacet !== 'brand' && brands.length && !brands.includes('all') && !brands.some((b) => b.toLowerCase() === String(product.brand || '').toLowerCase())) return false

  const search = (searchParams.get('search') || '').trim()
  if (search) {
    if (!productSearchMatches(search, [
      product.name, product.brand, product.sku, product.model, product.mpn,
      product.category, product.subcategory, product.accessoryType,
      product.description, product.specifications,
    ])) return false
  }

  if (skipFacet !== 'price') {
    const minPrice = Number(searchParams.get('minPrice') || 0)
    const maxPriceParam = searchParams.get('maxPrice')
    const maxPrice = maxPriceParam === null || maxPriceParam === '' ? Number.MAX_SAFE_INTEGER : Number(maxPriceParam)
    if (!Number.isFinite(minPrice) || !Number.isFinite(maxPrice) || minPrice > maxPrice) return false
    if (Number(product.price) < minPrice || Number(product.price) > maxPrice) return false
  }

  if (skipFacet !== 'stock' && searchParams.get('inStock') === 'true' && Number(product.stock) <= 0) return false

  const conditions = searchParams.getAll('condition').map(normalizeConditionLabel)
  if (skipFacet !== 'condition' && conditions.length > 0 && !conditions.includes(getProductCondition(product))) return false

  const specifications = getSpecificationValues(product)
  const accessoryType = searchParams.getAll('accessoryType')
  if (skipFacet !== 'accessoryType' && accessoryType.length > 0 && !accessoryType.includes(String(product.accessoryType || ''))) return false

  const selectedFacets = new Map<string, string[]>()
  for (const entry of searchParams.getAll('facet')) {
    const separator = entry.indexOf(':')
    if (separator < 1) continue
    const key = entry.slice(0, separator)
    const value = entry.slice(separator + 1)
    if (skipFacet === 'facet' || skipFacet === `facet:${key}`) continue
    selectedFacets.set(key, [...(selectedFacets.get(key) || []), value])
  }
  let facetFailed = false
  selectedFacets.forEach((values, key) => {
    if (!facetFailed && !values.some((value) => specValueMatches(key, specLookup(specifications, key), value))) facetFailed = true
  })
  if (!facetFailed) {
    // Numeric range params: range=KEY:min:max (either bound may be empty).
    for (const entry of searchParams.getAll('range')) {
      const sep = entry.indexOf(':')
      if (sep < 1) continue
      const key = entry.slice(0, sep)
      if (skipFacet === `range:${key}` || skipFacet === `facet:${key}`) continue
      const bounds = entry.slice(sep + 1).split(':')
      const minRaw = bounds[0] ?? ''
      const maxRaw = bounds[1] ?? ''
      const hasMin = minRaw.trim() !== ''
      const hasMax = maxRaw.trim() !== ''
      if (!hasMin && !hasMax) continue
      const min = hasMin ? Number(minRaw) : -Infinity
      const max = hasMax ? Number(maxRaw) : Infinity
      if ((hasMin && !Number.isFinite(min)) || (hasMax && !Number.isFinite(max))) { facetFailed = true; break }
      const value = numericSpecValue(key, specLookup(specifications, key))
      if (value === null || value < min || value > max) { facetFailed = true; break }
    }
  }
  return !facetFailed
}

function countFacet(products: any[], key: string) {
  const counts = new Map<string, number>()
  for (const product of products) {
    const value = specLookup(getSpecificationValues(product), key)
    const normalized = normalizedSpecValue(key, value)
    if (normalized === null) continue
    counts.set(normalized, (counts.get(normalized) || 0) + 1)
  }
  return Array.from(counts.entries())
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
}

// Shared query pipeline used by both the public API and the admin filter
// preview, guaranteeing identical filtering/facet behavior.
export async function executeStoreQuery(params: URLSearchParams): Promise<any> {
    const rawPage = Number(params.get('page') || 1)
    const rawLimit = Number(params.get('limit') || 24)
    const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1
    const limit = Number.isFinite(rawLimit) ? Math.min(60, Math.max(1, Math.floor(rawLimit))) : 24
    const minPrice = Number(params.get('minPrice') || 0)
    const maxPriceParam = params.get('maxPrice')
    const maxPrice = maxPriceParam === null || maxPriceParam === '' ? Number.MAX_SAFE_INTEGER : Number(maxPriceParam)
    if (!Number.isFinite(minPrice) || !Number.isFinite(maxPrice) || minPrice < 0 || maxPrice < 0 || minPrice > maxPrice) {
      return { error: 'Invalid price range', status: 400 }
    }

    const sortBy = params.get('sort') || 'default'
    const validSorts = ['default', 'price-low', 'price-high', 'name-asc', 'name-desc', 'newest']
    if (!validSorts.includes(sortBy)) {
      return { error: 'Invalid sort order', status: 400 }
    }

    let products = allProducts.filter((product) => matchesFilters(product, params))

    if (sortBy === 'price-low') products.sort((a, b) => Number(a.price) - Number(b.price))
    if (sortBy === 'price-high') products.sort((a, b) => Number(b.price) - Number(a.price))
    if (sortBy === 'name-asc') products.sort((a, b) => String(a.name).localeCompare(String(b.name)))
    if (sortBy === 'name-desc') products.sort((a, b) => String(b.name).localeCompare(String(a.name)))
    if (sortBy === 'newest') products.sort((a, b) => String(b.createdAt || b.sourceMetadata?.lastSynced || '').localeCompare(String(a.createdAt || a.sourceMetadata?.lastSynced || '')))
    if (sortBy === 'default') products.sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0))

    const categorySource = allProducts.filter((product) => matchesFilters(product, params, 'category'))
    const brandSource = allProducts.filter((product) => matchesFilters(product, params, 'brand'))
    const conditionSource = allProducts.filter((product) => matchesFilters(product, params, 'condition'))
    const accessoryTypeSource = allProducts.filter((product) => matchesFilters(product, params, 'accessoryType'))
    const specificationSource = allProducts.filter((product) => matchesFilters(product, params, 'facet'))
    const stockSource = allProducts.filter((product) => matchesFilters(product, params, 'stock'))

    const brandCounts = new Map<string, number>()
    for (const product of brandSource) {
      if (!product.brand || product.brand === 'Unknown') continue
      brandCounts.set(product.brand, (brandCounts.get(product.brand) || 0) + 1)
    }

    const brands = Array.from(brandCounts.entries())
      .map(([brand, count]) => ({ brand, count }))
      .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand))

    const conditionCounts = new Map<string, number>()
    for (const product of conditionSource) {
      const condition = getProductCondition(product)
      if (!condition) continue
      conditionCounts.set(condition, (conditionCounts.get(condition) || 0) + 1)
    }
    const conditions = Array.from(conditionCounts.entries())
      .map(([condition, count]) => ({ condition, count }))
      .sort((a, b) => b.count - a.count)

    const accessoryTypeCounts = new Map<string, number>()
    for (const product of accessoryTypeSource) {
      const type = String(product.accessoryType || '').trim()
      if (!type) continue
      accessoryTypeCounts.set(type, (accessoryTypeCounts.get(type) || 0) + 1)
    }
    const accessoryTypes = Array.from(accessoryTypeCounts.entries())
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count)

    const categorySet = new Set<string>()
    for (const product of categorySource) {
      categorySet.add(normalizedCategory(product.category))
      if (Array.isArray(product.categories)) {
        for (const category of product.categories) categorySet.add(normalizedCategory(category))
      }
    }
    const categories = Array.from(categorySet).filter(Boolean)
      .map((category) => ({
        category,
        count: categorySource.filter((product) => new Set([
          normalizedCategory(product.category),
          ...(Array.isArray(product.categories) ? product.categories.map(normalizedCategory) : []),
        ]).has(category)).length,
      }))
      .sort((a, b) => b.count - a.count)

    // Admin-managed filter configs are authoritative; legacy top-10 spec keys
    // are the fallback when no configs exist for this department.
    const departmentParam = params.get('department')
    const filterConfigs = configsForDepartment(departmentParam)
    const specifications: any[] = []

    if (filterConfigs.length > 0) {
      for (const cfg of filterConfigs.slice(0, 24)) {
        const eligible = allProducts.filter((product) =>
          matchesFilters(product, params, `facet:${cfg.key}`) && configAppliesToProduct(cfg, product))
        if (cfg.type === 'range' || cfg.type === 'number') {
          let min = Infinity, max = -Infinity, count = 0
          for (const product of eligible) {
            const v = numericSpecValue(cfg.key, specLookup(getSpecificationValues(product), cfg.key))
            if (v === null) continue
            count++
            if (v < min) min = v
            if (v > max) max = v
          }
          if (count > 0) {
            specifications.push({
              key: cfg.key, label: cfg.labelEn || cfg.key, labelAr: cfg.labelAr,
              type: 'range', unit: cfg.unit, min, max, values: [],
            })
          }
          continue
        }
        let values = countFacet(eligible, cfg.key)
        if (cfg.values?.length) {
          const allowed = new Set(cfg.values.map((v) => normalizedSpecValue(cfg.key, v)?.toLowerCase()).filter(Boolean))
          values = values.filter((v) => allowed.has(v.value.toLowerCase()))
        }
        // Cap emitted options — high-cardinality keys (Warranty, Model) would
        // otherwise flood the storefront filter panel.
        values = values.slice(0, 30)
        if (values.length > 0) {
          specifications.push({
            key: cfg.key,
            label: cfg.labelEn || cfg.key,
            labelAr: cfg.labelAr,
            type: cfg.type || 'multi-select',
            unit: cfg.unit,
            values,
          })
        }
      }
    } else {
      const specificationKeys = new Set<string>()
      for (const product of specificationSource) {
        for (const key of Object.keys(getSpecificationValues(product))) specificationKeys.add(key)
      }
      // Compute value counts lazily and stop after 10 non-empty facets —
      // the catalog has hundreds of spec keys, so mapping all of them would
      // mean a full catalog scan per key.
      for (const key of Array.from(specificationKeys)) {
        if (specifications.length >= 10) break
        const values = countFacet(
          allProducts.filter((product) => matchesFilters(product, params, `facet:${key}`)),
          key,
        )
        if (values.length > 0) specifications.push({ key, values })
      }
    }

    const total = products.length
    const totalPages = Math.ceil(total / limit)
    const safePage = Math.min(Math.max(page, 1), Math.max(totalPages, 1))
    const start = (safePage - 1) * limit
    const paginatedProducts = products.slice(start, start + limit).map((product) => {
      const { sourceMetadata, priceBeforeUplift, originalPriceBeforeUplift, priceUplift, priceCalculation, priceReview, departmentReview, syncPrice, ...publicProduct } = product
      return {
        ...publicProduct,
        condition: getProductCondition(product),
        images: (product.images || []).map(normalizeImageUrl).filter(Boolean),
        variants: publicVariants(product),
      }
    })

    return {
      products: paginatedProducts,
      pagination: { page: safePage, limit, total, totalPages, hasNext: safePage < totalPages, hasPrev: safePage > 1 },
      facets: {
        total: categorySource.length,
        categories,
        brands,
        conditions,
        accessoryTypes,
        specifications,
        stockCounts: {
          inStock: stockSource.filter((product) => Number(product.stock) > 0).length,
          outOfStock: stockSource.filter((product) => Number(product.stock) <= 0).length,
        },
      },
    }
}

export async function GET(request: NextRequest) {
  try {
    const rawParams = request.nextUrl.searchParams
    const department = rawParams.get('department')
    if (department && !VALID_DEPARTMENTS.has(department)) {
      return NextResponse.json({ error: 'Invalid department' }, { status: 400 })
    }
    const result = await executeStoreQuery(sanitizeFacetParams(rawParams))
    if (result?.error) {
      return NextResponse.json({ error: result.error }, { status: result.status || 400 })
    }
    return NextResponse.json(result, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } })
  } catch (error) {
    console.error('Store products API error:', error)
    return NextResponse.json({ error: 'Failed to load products' }, { status: 500 })
  }
}
