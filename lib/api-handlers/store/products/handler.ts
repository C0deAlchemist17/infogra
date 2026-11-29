import { NextRequest, NextResponse } from 'next/server'
import { getProductCondition, normalizeConditionLabel } from '@/lib/store/product-condition'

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

function normalizeSearchText(value: string) {
  return (value || '')
    .toLowerCase()
    .replace(/[ً-ْٰ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\u064B-\u065F\u0670]/g, '')
}

const AR_TO_EN_SEARCH: Record<string, string[]> = {
  'شاشه': ['monitor', 'screen', 'display'],
  'شاشات': ['monitor', 'screen', 'display'],
  'لاب توب': ['laptop', 'notebook'],
  'لاب': ['laptop', 'notebook'],
  'لابتوب': ['laptop', 'notebook'],
  'لاباتوب': ['laptop'],
  'كمبيوتر': ['desktop', 'pc', 'computer'],
  'جهاز': ['desktop', 'pc', 'computer', 'laptop'],
  'كيبورد': ['keyboard'],
  'لوحه مفاتيح': ['keyboard'],
  'ماوس': ['mouse', 'mice'],
  'فاره': ['mouse'],
  'سماعه': ['headset', 'headphone', 'earphone', 'earbud', 'earbuds'],
  'سماعات': ['headset', 'headphones'],
  'هيدفون': ['headset', 'headphone'],
  'هيدفونات': ['headset', 'headphones'],
  'رام': ['ram', 'memory', 'ddr'],
  'رامات': ['ram', 'memory'],
  'ذاكره': ['ram', 'memory'],
  'معالج': ['processor', 'cpu', 'ryzen', 'core i'],
  'معالجات': ['processor', 'cpu'],
  'بروسيسور': ['processor', 'cpu'],
  'كارت': ['card', 'gpu'],
  'كارت شاشه': ['graphics', 'gpu', 'video card'],
  'جرافيك': ['graphics', 'gpu'],
  'مذربورد': ['motherboard'],
  'مادر بورد': ['motherboard'],
  'بور سبلاي': ['power supply', 'psu'],
  'باور': ['power', 'psu'],
  'كيس': ['case', 'chassis'],
  'مبرد': ['cooling', 'cooler', 'fan'],
  'تبريد': ['cooling', 'cooler'],
  'تخزين': ['storage', 'ssd', 'hdd', 'nvme'],
  'هارد': ['storage', 'ssd', 'hdd', 'drive'],
  'فلاش': ['usb', 'flash'],
  'طابعه': ['printer'],
  'طابعة': ['printer'],
  'راوتر': ['router', 'networking', 'wifi'],
  'شبكه': ['network', 'router', 'ethernet'],
  'مايك': ['microphone', 'mic'],
  'مايكروفون': ['microphone', 'mic'],
  'سبيكر': ['speaker'],
  'مكبر': ['speaker'],
  'ساوند': ['sound', 'audio', 'speaker'],
  'اكسسوار': ['accessory', 'accessories'],
  'اكسسوارات': ['accessory', 'accessories'],
  'شاحن': ['charger', 'charging'],
  'كابل': ['cable'],
  'هرتز': ['hz'],
  'بوصه': ['inch'],
  'انش': ['inch'],
  'جيجا': ['gb'],
  'تيرا': ['tb'],
  'برو': ['pro'],
  'جرافيكس': ['graphics'],
}

function searchTokenMatches(token: string, haystack: string) {
  if (haystack.includes(token)) return true
  const synonyms = AR_TO_EN_SEARCH[token]
  return !!synonyms && synonyms.some((syn) => haystack.includes(syn))
}

function matchesFilters(product: any, searchParams: URLSearchParams, skipFacet?: string) {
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
  if (brands.length && !brands.includes('all') && !brands.some((b) => b.toLowerCase() === String(product.brand || '').toLowerCase())) return false

  const search = normalizeSearchText((searchParams.get('search') || '').trim())
  if (search) {
    const haystack = normalizeSearchText([product.name, product.brand, product.sku, product.model, product.mpn, product.category, product.subcategory, product.accessoryType, product.description, JSON.stringify(product.specifications || {})]
      .filter(Boolean).join(' '))
    if (haystack.includes(search)) {
      // full-phrase match
    } else {
      const tokens = search.split(/\s+/).filter((token) => token.length > 1)
      if (tokens.length === 0 || !tokens.every((token) => searchTokenMatches(token, haystack))) return false
    }
  }

  const minPrice = Number(searchParams.get('minPrice') || 0)
  const maxPriceParam = searchParams.get('maxPrice')
  const maxPrice = maxPriceParam === null || maxPriceParam === '' ? Number.MAX_SAFE_INTEGER : Number(maxPriceParam)
  if (!Number.isFinite(minPrice) || !Number.isFinite(maxPrice) || minPrice > maxPrice) return false
  if (Number(product.price) < minPrice || Number(product.price) > maxPrice) return false

  if (searchParams.get('inStock') === 'true' && Number(product.stock) <= 0) return false

  const conditions = searchParams.getAll('condition').map(normalizeConditionLabel)
  if (conditions.length > 0 && !conditions.includes(getProductCondition(product))) return false

  const specifications = getSpecificationValues(product)
  const accessoryType = searchParams.getAll('accessoryType')
  if (accessoryType.length > 0 && !accessoryType.includes(String(product.accessoryType || ''))) return false
  for (const entry of searchParams.getAll('facet')) {
    const separator = entry.indexOf(':')
    if (separator < 1) continue
    const key = entry.slice(0, separator)
    const value = entry.slice(separator + 1)
    if (skipFacet === key) continue
    if (String(specifications[key] ?? '').toLowerCase() !== value.toLowerCase()) return false
  }
  return true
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

    let products = allProducts.filter((product) => matchesFilters(product, params))

    const sortBy = params.get('sort') || 'default'
    if (sortBy === 'price-low') products.sort((a, b) => Number(a.price) - Number(b.price))
    if (sortBy === 'price-high') products.sort((a, b) => Number(b.price) - Number(a.price))
    if (sortBy === 'name-asc') products.sort((a, b) => String(a.name).localeCompare(String(b.name)))
    if (sortBy === 'name-desc') products.sort((a, b) => String(b.name).localeCompare(String(a.name)))
    if (sortBy === 'newest') products.sort((a, b) => String(b.createdAt || b.sourceMetadata?.lastSynced || '').localeCompare(String(a.createdAt || a.sourceMetadata?.lastSynced || '')))
    if (sortBy === 'default') products.sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0))

    const categoryParam = normalizedCategory(params.get('category') || 'all')
    const categoryParams = params.getAll('category').filter((category) => normalizedCategory(category) !== 'all')
    const categorySource = categoryParams.length > 0 || (categoryParam && categoryParam !== 'all')
      ? allProducts.filter((product) => matchesFilters(product, params, 'category'))
      : allProducts.filter((product) => matchesFilters(product, params, 'category'))

    const brandCounts = new Map<string, number>()
    for (const product of categorySource) {
      if (!product.brand || product.brand === 'Unknown') continue
      brandCounts.set(product.brand, (brandCounts.get(product.brand) || 0) + 1)
    }

    const brands = Array.from(brandCounts.entries())
      .map(([brand, count]) => ({ brand, count }))
      .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand))

    const conditionCounts = new Map<string, number>()
    for (const product of categorySource) {
      const condition = getProductCondition(product)
      if (!condition) continue
      conditionCounts.set(condition, (conditionCounts.get(condition) || 0) + 1)
    }
    const conditions = Array.from(conditionCounts.entries())
      .map(([condition, count]) => ({ condition, count }))
      .sort((a, b) => b.count - a.count)

    const accessoryTypeCounts = new Map<string, number>()
    for (const product of categorySource) {
      const type = String(product.accessoryType || '').trim()
      if (!type) continue
      accessoryTypeCounts.set(type, (accessoryTypeCounts.get(type) || 0) + 1)
    }
    const accessoryTypes = Array.from(accessoryTypeCounts.entries())
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count)

    const categorySet = new Set<string>()
    for (const product of allProducts) {
      categorySet.add(normalizedCategory(product.category))
      if (Array.isArray(product.categories)) {
        for (const category of product.categories) categorySet.add(normalizedCategory(category))
      }
    }
    const categories = Array.from(categorySet).filter(Boolean)
      .map((category) => ({
        category,
        count: allProducts.filter((product) => {
          const productCategories = [normalizedCategory(product.category), ...(Array.isArray(product.categories) ? product.categories.map(normalizedCategory) : [])]
          return productCategories.includes(category)
        }).length,
      }))
      .sort((a, b) => b.count - a.count)

    const specificationKeys = new Set<string>()
    for (const product of categorySource) {
      for (const key of Object.keys(getSpecificationValues(product))) specificationKeys.add(key)
    }

    const specifications = Array.from(specificationKeys).map((key) => ({
      key,
      values: countFacet(categorySource, key),
    })).filter((facet) => facet.values.length > 0).slice(0, 10)

    const total = products.length
    const totalPages = Math.ceil(total / limit)
    const safePage = Math.min(Math.max(page, 1), Math.max(totalPages, 1))
    const start = (safePage - 1) * limit
    const paginatedProducts = products.slice(start, start + limit).map((product) => ({
      ...product,
      condition: getProductCondition(product),
      images: (product.images || []).map(normalizeImageUrl).filter(Boolean),
    }))

    return NextResponse.json({
      products: paginatedProducts,
      pagination: { page: safePage, limit, total, totalPages, hasNext: safePage < totalPages, hasPrev: safePage > 1 },
      facets: { categories, brands, conditions, accessoryTypes, specifications, stockCounts: {
        inStock: products.filter((product) => Number(product.stock) > 0).length,
        outOfStock: products.filter((product) => Number(product.stock) <= 0).length,
      } },
    }, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } })
  } catch (error) {
    console.error('Store products API error:', error)
    return NextResponse.json({ error: 'Failed to load products' }, { status: 500 })
  }
}
