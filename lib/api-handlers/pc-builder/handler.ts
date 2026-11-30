import { NextRequest, NextResponse } from 'next/server'
import { extractPcSpecs, ComponentSlot } from '@/lib/pcbuilder/specs'
import { validateBuild, BuildItem } from '@/lib/pcbuilder/compatibility'
import { getPcBuilderProducts } from '@/lib/pcbuilder/catalog'
import { productSearchMatches } from '@/lib/store/product-search'

const productData = require('../../../data/storage/products.json')
const allProducts: any[] = productData.products

const SLOT_LABEL: Record<ComponentSlot, { en: string; ar: string }> = {
  cpu: { en: 'Processor', ar: 'المعالج' },
  motherboard: { en: 'Motherboard', ar: 'اللوحة الأم' },
  ram: { en: 'Memory (RAM)', ar: 'الذاكرة' },
  gpu: { en: 'Graphics Card', ar: 'كارت الشاشة' },
  storage: { en: 'Storage', ar: 'التخزين' },
  psu: { en: 'Power Supply', ar: 'مزود الطاقة' },
  case: { en: 'Case', ar: 'الكيسة' },
  cooler: { en: 'CPU Cooler', ar: 'مبرد المعالج' },
  fans: { en: 'Case Fans', ar: 'مراوح الكيسة' },
}

function productsForSlot(slot: ComponentSlot): any[] {
  return getPcBuilderProducts(allProducts, slot)
}

function summarize(p: any, slot: ComponentSlot) {
  const specs = extractPcSpecs(p, slot)
  const highlights: Record<string, string> = {}
  if (specs.socket) highlights.socket = specs.socket
  if (specs.ramType) highlights.memory = specs.ramType
  if (specs.ramFormFactor) highlights.formFactor = specs.ramFormFactor
  if (specs.ramCapacityGB) highlights.capacity = `${specs.ramCapacityGB}GB`
  if (specs.moboFormFactor) highlights.board = specs.moboFormFactor
  if (specs.chipset) highlights.chipset = specs.chipset
  if (specs.psuWatts) highlights.wattage = `${specs.psuWatts}W`
  if (specs.radiatorSizeMM) highlights.radiator = `${specs.radiatorSizeMM}mm`
  if (specs.fanSizeMM) highlights.fan = `${specs.fanSizeMM}mm`
  if (specs.storageType) highlights.type = specs.storageType
  return {
    id: p.id,
    name: p.name,
    sku: p.sku,
    price: p.price,
    stock: p.stock,
    condition: p.condition,
    image: (p.images || [])[0] || null,
    url: `/store/product/${p.id}`,
    specs: highlights,
  }
}

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams
    const slot = (params.get('slot') || '') as ComponentSlot
    if (!SLOT_LABEL[slot]) {
      return NextResponse.json({ error: 'Invalid component slot' }, { status: 400 })
    }
    const search = (params.get('search') || '').trim()
    const brand = (params.get('brand') || '').toLowerCase()
    const minPriceParam = params.get('minPrice')
    const maxPriceParam = params.get('maxPrice')
    const minPrice = minPriceParam === null || minPriceParam === '' ? 0 : Number(minPriceParam)
    const maxPrice = maxPriceParam === null || maxPriceParam === '' ? Infinity : Number(maxPriceParam)
    const inStockOnly = params.get('inStock') === 'true'
    const hideConflicts = params.get('hideConflicts') === 'true'
    const sortBy = params.get('sort') || 'default'
    const page = Number(params.get('page') || 1)
    const limit = Number(params.get('limit') || 24)

    if (!Number.isFinite(minPrice) || minPrice < 0 ||
      (maxPrice !== Infinity && (!Number.isFinite(maxPrice) || maxPrice < 0)) ||
      minPrice > maxPrice) {
      return NextResponse.json({ error: 'Invalid price range' }, { status: 400 })
    }
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 60) {
      return NextResponse.json({ error: 'Invalid pagination' }, { status: 400 })
    }
    if (!['default', 'price-low', 'price-high', 'name-asc', 'name-desc'].includes(sortBy)) {
      return NextResponse.json({ error: 'Invalid sort order' }, { status: 400 })
    }

    // Optional current build for compat annotation: build={"cpu":"id",...}
    let currentBuild: Record<string, string> = {}
    try {
      const raw = params.get('build')
      if (raw) {
        const parsed = JSON.parse(raw)
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) ||
          Object.entries(parsed).some(([key, value]) => !SLOT_LABEL[key as ComponentSlot] || typeof value !== 'string')) {
          return NextResponse.json({ error: 'Invalid current build' }, { status: 400 })
        }
        currentBuild = parsed
      }
    } catch {
      return NextResponse.json({ error: 'Invalid current build' }, { status: 400 })
    }

    const currentItems: BuildItem[] = Object.entries(currentBuild)
      .map(([s, id]) => {
        const product = allProducts.find((p) => p.id === id)
        return product ? { slot: s as ComponentSlot, product } : null
      })
      .filter(Boolean) as BuildItem[]

    const hasCompatibilityContext = currentItems.some((item) => item.slot !== slot) && slot !== 'fans'
    if (hideConflicts && !hasCompatibilityContext) {
      return NextResponse.json({ error: 'Select another component before filtering by compatibility' }, { status: 400 })
    }

    const filterPool = productsForSlot(slot).filter((p) => {
      if (!productSearchMatches(search, [p.name, p.brand, p.sku, p.model, p.specifications])) return false
      if (Number(p.price) < minPrice || Number(p.price) > maxPrice) return false
      if (inStockOnly && Number(p.stock) <= 0) return false
      return true
    })
    const pool = filterPool.filter((p) => !brand || brand === 'all' || (p.brand || '').toLowerCase() === brand)

    // Annotate compatibility vs current build (excluding same slot)
    let annotated: { product: any; compat: 'pass' | 'fail' | 'unverified' | 'unknown'; reason?: string }[] = []
    if (currentItems.length && slot !== 'fans') {
      annotated = pool.map((p) => {
        const trial: BuildItem[] = [...currentItems.filter((i) => i.slot !== slot), { slot, product: p }]
        const v = validateBuild(trial)
        const relevant = v.checks.filter((c) => c.products.some((n) => n === (p.name || p.id)) || c.id.includes(slot))
        const hasFail = relevant.some((c) => c.status === 'fail')
        const hasUnv = relevant.some((c) => c.status === 'unverified')
        return {
          product: p,
          compat: hasFail ? 'fail' : hasUnv ? 'unverified' : 'pass',
          reason: relevant.find((c) => c.status !== 'pass')?.messageEn,
        }
      })
      const rank = { pass: 0, unverified: 1, fail: 2, unknown: 3 }
      annotated.sort((a, b) => rank[a.compat] - rank[b.compat] || Number(b.product.stock > 0) - Number(a.product.stock > 0) || Number(a.product.price) - Number(b.product.price))
    } else {
      annotated = pool.map((p) => ({ product: p, compat: 'unknown' as const }))
      annotated.sort((a, b) => Number(b.product.stock > 0) - Number(a.product.stock > 0) || Number(a.product.price) - Number(b.product.price))
    }

    if (hideConflicts) annotated = annotated.filter((item) => item.compat !== 'fail')

    if (sortBy === 'price-low') annotated.sort((a, b) => Number(a.product.price) - Number(b.product.price))
    if (sortBy === 'price-high') annotated.sort((a, b) => Number(b.product.price) - Number(a.product.price))
    if (sortBy === 'name-asc') annotated.sort((a, b) => String(a.product.name).localeCompare(String(b.product.name)))
    if (sortBy === 'name-desc') annotated.sort((a, b) => String(b.product.name).localeCompare(String(a.product.name)))

    const total = annotated.length
    const totalPages = Math.max(1, Math.ceil(total / limit))
    const safePage = Math.min(page, totalPages)
    const slice = annotated.slice((safePage - 1) * limit, safePage * limit)

    const brands = Array.from(new Set(filterPool.map((p) => p.brand).filter((b) => b && b !== 'Unknown'))).sort()

    return NextResponse.json({
      slot,
      label: SLOT_LABEL[slot],
      products: slice.map((a) => ({ ...summarize(a.product, slot), compat: a.compat, compatReason: a.reason })),
      pagination: { page: safePage, limit, total, totalPages },
      filters: { brands },
    }, { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120' } })
  } catch (error) {
    console.error('PC builder API error:', error)
    return NextResponse.json({ error: 'Failed to load components' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const build = (body?.build || {}) as Record<string, string>
    const items: BuildItem[] = []
    const missingProducts: string[] = []
    for (const [slot, id] of Object.entries(build)) {
      if (!SLOT_LABEL[slot as ComponentSlot]) continue
      const product = allProducts.find((p) => p.id === id)
      if (!product) { missingProducts.push(id); continue }
      items.push({ slot: slot as ComponentSlot, product, quantity: Number(body?.quantities?.[id]) || 1 })
    }
    if (missingProducts.length) {
      return NextResponse.json({ error: 'Some products no longer exist', missing: missingProducts }, { status: 400 })
    }
    const validation = validateBuild(items)
    // Fresh product data for cart revalidation
    const products = items.map((i) => ({
      slot: i.slot,
      id: i.product.id,
      name: i.product.name,
      sku: i.product.sku,
      price: Number(i.product.price),
      stock: Number(i.product.stock),
      quantity: i.quantity || 1,
      image: (i.product.images || [])[0] || null,
      url: `/store/product/${i.product.id}`,
    }))
    return NextResponse.json({ validation, products })
  } catch (error) {
    console.error('PC builder validate error:', error)
    return NextResponse.json({ error: 'Validation failed' }, { status: 500 })
  }
}
