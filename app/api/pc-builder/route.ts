import { NextRequest, NextResponse } from 'next/server'
import { extractPcSpecs, ComponentSlot, SLOT_CATEGORIES } from '@/lib/pcbuilder/specs'
import { validateBuild, BuildItem } from '@/lib/pcbuilder/compatibility'

const productData = require('../../../data/storage/products.json')
const allProducts: any[] = productData.products

const SLOT_QUERY: Record<ComponentSlot, RegExp> = {
  cpu: /.*/,
  motherboard: /.*/,
  ram: /.*/,
  gpu: /.*/,
  storage: /.*/,
  psu: /.*/,
  case: /.*/,
  cooler: /cooler|aio|liquid cool|heatsink/i,
  fans: /case fan|fan kit|chassis fan|system fan/i,
}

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
  const cats = SLOT_CATEGORIES[slot]
  let pool = allProducts.filter((p) =>
    cats.includes(p.category) || (Array.isArray(p.categories) && p.categories.some((c: string) => cats.includes(c)))
  )
  if (slot === 'cooler' || slot === 'fans') {
    pool = allProducts.filter((p) => p.category === 'accessories' && SLOT_QUERY[slot].test(p.name || ''))
  }
  // storage slot should also allow accessories? keep category-driven
  return pool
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
    const search = (params.get('search') || '').trim().toLowerCase()
    const brand = (params.get('brand') || '').toLowerCase()
    const minPrice = Number(params.get('minPrice') || 0)
    const maxPrice = params.get('maxPrice') ? Number(params.get('maxPrice')) : Infinity
    const inStockOnly = params.get('inStock') === 'true'
    const page = Math.max(1, Number(params.get('page') || 1))
    const limit = Math.min(60, Math.max(1, Number(params.get('limit') || 24)))

    // Optional current build for compat annotation: build={"cpu":"id",...}
    let currentBuild: Record<string, string> = {}
    try {
      const raw = params.get('build')
      if (raw) currentBuild = JSON.parse(raw)
    } catch { /* ignore */ }

    const currentItems: BuildItem[] = Object.entries(currentBuild)
      .map(([s, id]) => {
        const product = allProducts.find((p) => p.id === id)
        return product ? { slot: s as ComponentSlot, product } : null
      })
      .filter(Boolean) as BuildItem[]

    let pool = productsForSlot(slot).filter((p) => {
      if (search && !(p.name || '').toLowerCase().includes(search) && !(p.sku || '').toLowerCase().includes(search)) return false
      if (brand && brand !== 'all' && (p.brand || '').toLowerCase() !== brand) return false
      if (Number(p.price) < minPrice || Number(p.price) > maxPrice) return false
      if (inStockOnly && Number(p.stock) <= 0) return false
      return true
    })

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

    const total = annotated.length
    const totalPages = Math.max(1, Math.ceil(total / limit))
    const safePage = Math.min(page, totalPages)
    const slice = annotated.slice((safePage - 1) * limit, safePage * limit)

    const brands = Array.from(new Set(pool.map((p) => p.brand).filter((b) => b && b !== 'Unknown'))).sort()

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
