import { NextRequest, NextResponse } from 'next/server'
import { getProductCondition, normalizeConditionLabel } from '@/lib/store/product-condition'
import { productSearchMatches } from '@/lib/store/product-search'

const productData = require('../../../../data/storage/products.json')
let allProducts: any[] = productData.products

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

function matchesFilters(product: any, searchParams: URLSearchParams, skipFacet?: string) {
  const department = searchParams.get('department')
  if (department && product.department !== department) return false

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
    if (!facetFailed && !values.some((value) => String(specifications[key] ?? '').toLowerCase() === value.toLowerCase())) facetFailed = true
  })
  return !facetFailed
}

function countFacet(products: any[], key: string) {
  const counts = new Map<string, number>()
  for (const product of products) {
    const value = getSpecificationValues(product)[key]
    if (value === undefined || value === null || String(value).trim() === '') continue
    const label = String(value).trim()
    counts.set(label, (counts.get(label) || 0) + 1)
  }
  return Array.from(counts.entries())
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
}

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams
    const rawPage = Number(params.get('page') || 1)
    const rawLimit = Number(params.get('limit') || 24)
    const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1
    const limit = Number.isFinite(rawLimit) ? Math.min(60, Math.max(1, Math.floor(rawLimit))) : 24
    const minPrice = Number(params.get('minPrice') || 0)
    const maxPriceParam = params.get('maxPrice')
    const maxPrice = maxPriceParam === null || maxPriceParam === '' ? Number.MAX_SAFE_INTEGER : Number(maxPriceParam)
    if (!Number.isFinite(minPrice) || !Number.isFinite(maxPrice) || minPrice < 0 || maxPrice < 0 || minPrice > maxPrice) {
      return NextResponse.json({ error: 'Invalid price range' }, { status: 400 })
    }

    const sortBy = params.get('sort') || 'default'
    const validSorts = ['default', 'price-low', 'price-high', 'name-asc', 'name-desc', 'newest']
    if (!validSorts.includes(sortBy)) {
      return NextResponse.json({ error: 'Invalid sort order' }, { status: 400 })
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

    const specificationKeys = new Set<string>()
    for (const product of specificationSource) {
      for (const key of Object.keys(getSpecificationValues(product))) specificationKeys.add(key)
    }

    // Compute value counts lazily and stop after 10 non-empty facets —
    // the catalog has hundreds of spec keys, so mapping all of them would
    // mean a full catalog scan per key.
    const specifications: { key: string; values: { value: string; count: number }[] }[] = []
    for (const key of Array.from(specificationKeys)) {
      if (specifications.length >= 10) break
      const values = countFacet(
        allProducts.filter((product) => matchesFilters(product, params, `facet:${key}`)),
        key,
      )
      if (values.length > 0) specifications.push({ key, values })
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
      }
    })

    return NextResponse.json({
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
    }, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } })
  } catch (error) {
    console.error('Store products API error:', error)
    return NextResponse.json({ error: 'Failed to load products' }, { status: 500 })
  }
}
