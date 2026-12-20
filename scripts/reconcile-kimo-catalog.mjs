import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { load } from 'cheerio'
import { applyKimoPriceRule, classifyDepartment, effectiveCondition } from './kimo-rules.mjs'

const BASE_URL = 'https://kimostore.net'
const PAGE_SIZE = 250
const MAX_PAGES = 100
const PAGE_DELAY_MS = 750
const USER_AGENT = 'Infogra Kimo catalog reconciliation/1.0'
const PRICE_RULES_VERSION = 'KIMO_PRICE_RULES_V1'
const catalogPath = path.join(process.cwd(), 'data', 'storage', 'products.json')
const categoryDefaults = {
  accessories: { name: 'Accessories', nameAr: 'إكسسوارات', icon: '🎁' },
  cases: { name: 'Cases', nameAr: 'كيسات', icon: '📦' },
  cooling: { name: 'Cooling', nameAr: 'تبريد', icon: '❄️' },
  desktops: { name: 'Desktops', nameAr: 'كمبيوتر مكتبي', icon: '🖥️' },
  'graphics-cards': { name: 'Graphics Cards', nameAr: 'كروت شاشة', icon: '🎮' },
  headsets: { name: 'Headsets', nameAr: 'سماعات', icon: '🎧' },
  'home-appliances': { name: 'Home Appliances', nameAr: 'أجهزة منزلية', icon: '🏠' },
  keyboards: { name: 'Keyboards', nameAr: 'كيبورد', icon: '⌨️' },
  laptops: { name: 'Laptops', nameAr: 'لابتوبات', icon: '💻' },
  mice: { name: 'Mice', nameAr: 'ماوس', icon: '🖱️' },
  monitors: { name: 'Monitors', nameAr: 'شاشات', icon: '🖥️' },
  motherboards: { name: 'Motherboards', nameAr: 'ماذربورد', icon: '🔧' },
  phones: { name: 'Phones & Tablets', nameAr: 'موبايلات وتابلت', icon: '📱' },
  'power-supplies': { name: 'Power Supplies', nameAr: 'باور سبلاي', icon: '🔌' },
  printers: { name: 'Printers', nameAr: 'طابعات', icon: '🖨️' },
  processors: { name: 'Processors', nameAr: 'معالجات', icon: '⚡' },
  ram: { name: 'Memory', nameAr: 'رامات', icon: '💾' },
  'routers-networking': { name: 'Networking', nameAr: 'شبكات', icon: '📡' },
  'security-systems': { name: 'Security Systems', nameAr: 'أنظمة المراقبة والأمان', icon: '🔒' },
  speakers: { name: 'Speakers', nameAr: 'مكبرات صوت', icon: '🔊' },
  'spare-parts': { name: 'Spare Parts', nameAr: 'قطع غيار', icon: '🧩' },
  software: { name: 'Software', nameAr: 'برامج', icon: '💿' },
  storage: { name: 'Storage', nameAr: 'تخزين', icon: '💿' },
}

const brandAliases = new Map([
  ['asus', 'ASUS'],
  ['gigabyte', 'GIGABYTE'],
  ['blisbond', 'BLISBOND'],
  ['mix max', 'MIX MAX'],
  ['tp-link', 'TP-Link'],
  ['id-cooling', 'ID-COOLING'],
  ['g.skill', 'G.Skill'],
])

const pause = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds))
const roundMoney = (value) => Math.round(value * 100) / 100

function slugify(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function sourceHandle(product) {
  const metadata = product.sourceMetadata || {}
  const direct = metadata.sourceProductId || product.handle
  if (direct && !String(direct).includes('/')) return String(direct).trim().toLowerCase()
  const sourceUrl = metadata.sourceUrl || direct
  if (!sourceUrl) return ''

  try {
    const url = new URL(sourceUrl, BASE_URL)
    if (url.hostname.toLowerCase() !== 'kimostore.net') return ''
    const match = url.pathname.match(/\/products\/([^/]+)/i)
    return match ? decodeURIComponent(match[1]).toLowerCase() : ''
  } catch {
    return ''
  }
}

function titleCase(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\b([a-z])/g, (letter) => letter.toUpperCase())
    .trim()
}

export function inferCategory(product) {
  const type = String(product.product_type || '').toLowerCase().replace(/[_-]+/g, ' ')
  const tags = Array.isArray(product.tags) ? product.tags.join(' ').toLowerCase().replace(/[_-]+/g, ' ') : ''
  const title = String(product.title || '').toLowerCase().replace(/[_-]+/g, ' ')

  const classify = (text) => {
    if (/\b(surveillance|cctv|security camera|dvr|nvr|video surveillance)\b/.test(text)) return 'security-systems'
    if (/\b(mobile phone|smartphone|tablet|ipad|smart watch|smartwatch)\b/.test(text)) return 'phones'
    if (/\b(laptops?|notebooks?)\b/.test(text) && !/\b(accessories|bag|battery|charger|case|cover|screen|cable|stand)\b/.test(text)) return 'laptops'
    if (/\b(desktop|all in one|mini pc|pc tower)\b/.test(text)) return 'desktops'
    if (/\b(monitors?|display)\b/.test(text) && !/\b(accessories|cable|stand|mount|adapter)\b/.test(text)) return 'monitors'
    if (/\b(motherboards?|mainboards?)\b/.test(text)) return 'motherboards'
    if (/\b(processors?|cpu)\b/.test(text)) return 'processors'
    if (/\b(graphics cards?|video cards?|gpu|vga cards?)\b/.test(text)) return 'graphics-cards'
    if (/\b(ram|memory module|ddr[345])\b/.test(text)) return 'ram'
    if (/\b(ssd|hdd|hard disk|flash drive|usb drive|storage device)\b/.test(text)) return 'storage'
    if (/\b(power supply|psu)\b/.test(text)) return 'power-supplies'
    if (/\b(computer case|pc case|computer chassis)\b/.test(text)) return 'cases'
    if (/\b(internal fan|cooling system|cpu cooler|liquid cooler)\b/.test(text)) return 'cooling'
    if (/\b(keyboards?)\b/.test(text)) return 'keyboards'
    if (/\b(mouse|mice)\b/.test(text) && !/\bpad\b/.test(text)) return 'mice'
    if (/\b(speakers?|subwoofers?|home theater)\b/.test(text)) return 'speakers'
    if (/\b(headsets?|earbuds?|earphones?|headphones?|microphones?)\b/.test(text)) return 'headsets'
    if (/\b(routers?|switch|access point|networking|network adapter|wifi router)\b/.test(text)) return 'routers-networking'
    if (/\b(printers?|scanners?)\b/.test(text)) return 'printers'
    if (/\b(sewing machines?|vacuum cleaners?|washing machines?|refrigerators?|air conditioners?|kitchen appliances?|home appliances?|coffee makers?|insect killers?|personal care)\b/.test(text)) return 'home-appliances'
    if (/\b(spare parts|replacement parts)\b/.test(text)) return 'spare-parts'
    if (/\b(software|operating system|antivirus)\b/.test(text)) return 'software'
    return undefined
  }

  return classify(type)
    || classify(title)
    || classify(tags)
    || (categoryDefaults[product.fallbackCategory] ? product.fallbackCategory : 'accessories')
}

function parseDescription(html) {
  const $ = load(html || '')
  $('script, style, noscript').remove()

  const plainText = ($('body').text() || $.root().text())
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 5000)
  const specifications = {}
  const features = []

  $('tr').each((_, row) => {
    const cells = $(row).find('th, td').map((__, cell) => $(cell).text().trim()).get().filter(Boolean)
    if (cells.length >= 2 && cells[0].length <= 80) specifications[cells[0].replace(/:$/, '')] = cells.slice(1).join(' ')
  })

  $('li').each((_, item) => {
    const text = $(item).text().replace(/\s+/g, ' ').trim()
    if (!text) return
    features.push(text)
    const separator = text.indexOf(':')
    if (separator > 0 && separator < 80) {
      const key = text.slice(0, separator).trim()
      const value = text.slice(separator + 1).trim()
      if (value) specifications[key] = value
    }
  })

  return {
    description: plainText,
    specifications,
    features: [...new Set(features)].slice(0, 10),
  }
}

function normalizedImageUrl(image) {
  const source = image?.src || image?.url
  if (!source) return ''
  try {
    const url = new URL(source, BASE_URL)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return ''
    return url.href
  } catch {
    return ''
  }
}

function validVariants(product) {
  if (!Array.isArray(product.variants) || product.variants.length === 0) {
    throw new Error(`Kimo product ${product.handle} has no variants`)
  }

  return product.variants
    .map((variant) => {
      const price = Number(variant.price)
      const compareAtPrice = variant.compare_at_price == null || variant.compare_at_price === ''
        ? undefined
        : Number(variant.compare_at_price)
      if (!Number.isFinite(price) || price <= 0 || typeof variant.available !== 'boolean') return null
      return {
        ...variant,
        price: roundMoney(price),
        compareAtPrice: Number.isFinite(compareAtPrice) && compareAtPrice > price
          ? roundMoney(compareAtPrice)
          : undefined,
      }
    })
    .filter(Boolean)
}

function selectedVariant(variants) {
  const available = variants.filter((variant) => variant.available)
  const candidates = available.length > 0 ? available : variants
  return candidates.reduce((cheapest, variant) => variant.price < cheapest.price ? variant : cheapest)
}

function brandName(vendor, existingProduct, existingBrands) {
  const raw = String(vendor || '').trim()
  if (!raw) return existingProduct?.brand || 'Unknown'
  const key = raw.toLowerCase()
  const existing = existingBrands.find((brand) => brand.name?.toLowerCase() === key)
    || (existingProduct?.brand?.toLowerCase() === key ? { name: existingProduct.brand } : null)
  return existing?.name || brandAliases.get(key) || raw
}

export function mapKimoProduct(source, existingProduct, existingBrands = [], checkedAt = new Date().toISOString()) {
  if (!source.handle || !source.title) throw new Error('Kimo product is missing its handle or title')
  const variants = validVariants(source)
  if (variants.length === 0) throw new Error(`Kimo product ${source.handle} has no valid priced variants`)

  const variant = selectedVariant(variants)
  const sourcePrice = variant.price
  const sourceOriginalPrice = variant.compareAtPrice || sourcePrice
  const available = variants.some((item) => item.available)
  const parsed = parseDescription(source.body_html)
  const images = [...new Set((Array.isArray(source.images) ? source.images : [])
    .map(normalizedImageUrl)
    .filter(Boolean))]
  const category = inferCategory({ ...source, fallbackCategory: existingProduct?.category })
  const productType = String(source.product_type || '').trim()
  const description = parsed.description || existingProduct?.description || ''
  const sourceWarranty = description.match(/\b(?:warranty|guarantee)\s*:\s*([^.;]+)/i)?.[0]
  const titleCondition = `${source.title} ${productType} ${(source.tags || []).join(' ')}`.toLowerCase()
  const condition = /\b(used|refurbished|renewed)\b/.test(titleCondition) ? 'refurbished' : existingProduct?.condition || 'new'
  const productSlug = existingProduct?.slug || `${category}/${slugify(source.handle)}`
  const discount = sourceOriginalPrice > sourcePrice
    ? Math.round(((sourceOriginalPrice - sourcePrice) / sourceOriginalPrice) * 100)
    : 0
  const id = String(source.handle).toLowerCase()
  const sourceUrl = `${BASE_URL}/products/${encodeURIComponent(source.handle)}`
  const priceCondition = effectiveCondition({ name: String(source.title || ''), condition })
  const priceResult = applyKimoPriceRule(sourcePrice, priceCondition)
  const finalPrice = priceResult.status === 'ok' ? priceResult.displayPrice : null
  const department = classifyDepartment({ name: String(source.title || ''), category, subcategory: productType ? titleCase(productType) : existingProduct?.subcategory || '' })

  return {
    ...existingProduct,
    id,
    sku: variant.sku || existingProduct?.sku || id,
    name: String(source.title).trim(),
    slug: productSlug,
    category,
    subcategory: productType ? titleCase(productType) : existingProduct?.subcategory || '',
    price: finalPrice,
    originalPrice: finalPrice,
    priceReview: priceResult.status === 'review' ? priceResult.reason : null,
    priceCalculation: {
      version: PRICE_RULES_VERSION,
      calculatedAt: checkedAt,
      ...(priceResult.status === 'ok'
        ? { rule: priceResult.rule, sourcePrice: priceResult.sourcePrice, adjustment: priceResult.adjustment, usedMarkup: priceResult.usedMarkup, exactPrice: priceResult.exactPrice, displayPrice: priceResult.displayPrice }
        : { rule: 'manual-review', reason: priceResult.reason, sourcePrice: priceResult.sourcePrice ?? null }),
    },
    department: department === 'other' || department === 'review' ? undefined : department,
    departmentReview: department === 'review' ? `unclassified:${category}>${productType || ''}` : null,
    discount,
    brand: brandName(source.vendor, existingProduct, existingBrands),
    images: images.length > 0 ? images : existingProduct?.images || [],
    specifications: Object.keys(parsed.specifications).length > 0
      ? parsed.specifications
      : existingProduct?.specifications || {},
    description,
    features: parsed.features.length > 0 ? parsed.features : existingProduct?.features || [],
    stock: available ? 100 : 0,
    condition,
    warranty: sourceWarranty || existingProduct?.warranty || '',
    rating: existingProduct?.rating || 0,
    reviews: existingProduct?.reviews || 0,
    isNew: existingProduct?.isNew ?? true,
    isBestSeller: existingProduct?.isBestSeller ?? false,
    isFeatured: existingProduct?.isFeatured ?? false,
    syncPrice: true,
    status: available ? 'active' : 'out-of-stock',
    categories: [category],
    createdAt: existingProduct?.createdAt || source.created_at || checkedAt,
    updatedAt: checkedAt,
    priceBeforeUplift: sourcePrice,
    originalPriceBeforeUplift: sourceOriginalPrice,
    priceUplift: { version: PRICE_RULES_VERSION, appliedAt: checkedAt, factor: priceResult.usedMarkup ?? 1 },
    sourceMetadata: {
      ...existingProduct?.sourceMetadata,
      source: 'Kimo Store',
      sourceProductId: id,
      sourceUrl,
      sourceSku: variant.sku || existingProduct?.sourceMetadata?.sourceSku,
      sourcePrice,
      sourceOriginalPrice,
      lastSeen: checkedAt,
      lastSynced: checkedAt,
      availabilityStatus: available ? 'in-stock' : 'out-of-stock',
      availabilityCheckedAt: checkedAt,
    },
  }
}

function makeCategories(products, existingCategories) {
  const existingById = new Map(existingCategories.map((category) => [category.id, category]))
  const groups = new Map()
  for (const product of products) {
    if (!groups.has(product.category)) groups.set(product.category, { count: 0, subcategories: new Set() })
    const group = groups.get(product.category)
    group.count++
    if (product.subcategory) group.subcategories.add(product.subcategory)
  }

  return [...groups.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([id, group]) => {
      const existing = existingById.get(id)
      const defaults = categoryDefaults[id] || { name: titleCase(id), nameAr: undefined, icon: '📦' }
      return {
        ...existing,
        id,
        name: existing?.name || defaults.name,
        ...(existing?.nameAr || defaults.nameAr ? { nameAr: existing?.nameAr || defaults.nameAr } : {}),
        slug: existing?.slug || id,
        icon: existing?.icon || defaults.icon,
        subcategories: [...group.subcategories].sort((left, right) => left.localeCompare(right)),
        productCount: group.count,
      }
    })
}

function makeBrands(products, existingBrands) {
  const existingByName = new Map(existingBrands.map((brand) => [String(brand.name || '').toLowerCase(), brand]))
  const names = new Map()
  for (const product of products) {
    const key = String(product.brand || 'Unknown').toLowerCase()
    if (!names.has(key)) names.set(key, product.brand || 'Unknown')
  }

  return [...names.entries()]
    .sort(([, left], [, right]) => left.localeCompare(right))
    .map(([key, name]) => {
      const existing = existingByName.get(key)
      const slug = existing?.slug || slugify(name)
      return {
        ...existing,
        id: existing?.id || slug,
        name,
        slug,
        logo: existing?.logo || '',
        featured: existing?.featured || false,
      }
    })
}

export function buildReconciledCatalog(catalog, remoteProducts, checkedAt = new Date().toISOString()) {
  if (!Array.isArray(catalog.products) || !Array.isArray(remoteProducts) || remoteProducts.length === 0) {
    throw new Error('Local or live product catalog is empty or malformed')
  }

  const existingKimo = new Map()
  for (const product of catalog.products) {
    if (product.sourceMetadata?.source !== 'Kimo Store') continue
    const handle = sourceHandle(product)
    if (!handle) throw new Error(`Local Kimo product ${product.id} has no valid source handle`)
    if (existingKimo.has(handle)) throw new Error(`Local Kimo catalog contains duplicate source handle ${handle}`)
    existingKimo.set(handle, product)
  }

  const remoteHandles = new Set()
  const products = remoteProducts.map((source) => {
    const handle = String(source.handle || '').trim().toLowerCase()
    if (!handle || remoteHandles.has(handle)) throw new Error(`Kimo returned a missing or duplicate handle: ${source.handle}`)
    remoteHandles.add(handle)
    const product = mapKimoProduct(source, existingKimo.get(handle), catalog.brands || [], checkedAt)
    if (product.images.length === 0) throw new Error(`Kimo product ${handle} has no valid image`)
    return product
  })

  const categories = makeCategories(products, catalog.categories || [])
  const brands = makeBrands(products, catalog.brands || [])
  const reconciled = {
    ...catalog,
    products,
    categories,
    brands,
    metadata: {
      ...catalog.metadata,
      lastUpdated: checkedAt,
      totalProducts: products.length,
      importSource: 'Kimo Store',
    },
  }

  validateReconciledCatalog(reconciled, remoteProducts)
  return reconciled
}

export function validateReconciledCatalog(catalog, remoteProducts) {
  const handles = new Set()
  const categoryCounts = new Map()
  for (const product of catalog.products) {
    const handle = sourceHandle(product)
    if (!handle || handles.has(handle)) throw new Error('Reconciled catalog contains a missing or duplicate Kimo handle')
    handles.add(handle)
    if (product.sourceMetadata?.source !== 'Kimo Store') throw new Error('Reconciled catalog contains a non-Kimo product')
    const priceCheck = applyKimoPriceRule(product.sourceMetadata.sourcePrice, effectiveCondition(product))
    const expectedPrice = priceCheck.status === 'ok' ? priceCheck.displayPrice : null
    if (product.price !== expectedPrice) {
      throw new Error(`Product ${handle} does not match the approved KIMO_PRICE_RULES_V1 pricing`)
    }
    if (product.stock > 0 !== (product.sourceMetadata.availabilityStatus === 'in-stock')) {
      throw new Error(`Product ${handle} has inconsistent stock and availability status`)
    }
    categoryCounts.set(product.category, (categoryCounts.get(product.category) || 0) + 1)
  }

  if (catalog.products.length !== remoteProducts.length) throw new Error('Reconciled product count does not match the live Kimo catalog')
  for (const category of catalog.categories) {
    if (category.productCount !== categoryCounts.get(category.id)) {
      throw new Error(`Category ${category.id} has an incorrect product count`)
    }
  }
}

async function fetchJson(url) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000)
    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
        signal: controller.signal,
      })
      if ((response.status === 429 || response.status >= 500) && attempt < 3) {
        const retryAfter = Number(response.headers.get('retry-after'))
        await pause(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 1000 * (2 ** attempt))
        continue
      }
      if (!response.ok) throw new Error(`Kimo request failed with HTTP ${response.status}`)
      return response.json()
    } catch (error) {
      if (attempt === 3 || (error instanceof Error && error.message.startsWith('Kimo request failed'))) throw error
      await pause(1000 * (2 ** attempt))
    } finally {
      clearTimeout(timeout)
    }
  }
  throw new Error('Kimo request failed after retries')
}

export async function fetchAllKimoProducts() {
  const products = []
  const handles = new Set()

  for (let page = 1; page <= MAX_PAGES; page++) {
    if (page > 1) await pause(PAGE_DELAY_MS)
    const response = await fetchJson(`${BASE_URL}/products.json?limit=${PAGE_SIZE}&page=${page}`)
    if (!Array.isArray(response?.products)) throw new Error(`Kimo returned an unexpected response on page ${page}`)
    if (response.products.length === 0) {
      if (page === 1) throw new Error('Kimo returned an empty product catalog')
      break
    }

    for (const product of response.products) {
      if (!product.handle || handles.has(String(product.handle).toLowerCase())) {
        throw new Error(`Kimo returned a missing or duplicate product handle: ${product.handle}`)
      }
      handles.add(String(product.handle).toLowerCase())
      products.push(product)
    }

    console.log(`Kimo Store: scanned page ${page} (${response.products.length} products)`)
    if (response.products.length < PAGE_SIZE) return products
    if (page === MAX_PAGES) throw new Error(`Kimo scan exceeded the ${MAX_PAGES}-page safety limit`)
  }

  return products
}

function reportCatalog(currentCatalog, reconciled, remoteProducts) {
  const existingKimo = currentCatalog.products.filter((product) => product.sourceMetadata?.source === 'Kimo Store')
  const existingByHandle = new Map(existingKimo.map((product) => [sourceHandle(product), product]))
  const finalHandles = new Set(reconciled.products.map(sourceHandle))
  const existingHandles = new Set(existingKimo.map(sourceHandle))
  const categoryCounts = Object.fromEntries(reconciled.categories.map(({ id, productCount }) => [id, productCount]))
  return {
    liveKimoProducts: remoteProducts.length,
    previousProducts: currentCatalog.products.length,
    previousKimoProducts: existingKimo.length,
    removedNonKimoProducts: currentCatalog.products.length - existingKimo.length,
    matchedKimoProducts: [...existingHandles].filter((handle) => finalHandles.has(handle)).length,
    newlyAddedKimoProducts: [...finalHandles].filter((handle) => !existingHandles.has(handle)).length,
    staleKimoProductsRemoved: [...existingHandles].filter((handle) => !finalHandles.has(handle)).length,
    finalProducts: reconciled.products.length,
    inStock: reconciled.products.filter((product) => product.stock > 0).length,
    outOfStock: reconciled.products.filter((product) => product.stock === 0).length,
    productsWithImages: reconciled.products.filter((product) => product.images.length > 0).length,
    productsWithDescriptions: reconciled.products.filter((product) => product.description.trim()).length,
    productsWithMultipleVariants: remoteProducts.filter((product) => product.variants.length > 1).length,
    priceChanges: reconciled.products.filter((product) => {
      const old = existingByHandle.get(product.id)
      return !old || old.price !== product.price
    }).length,
    categoryCounts,
  }
}

async function writeCatalog(original, reconciled, checkedAt) {
  const storageDir = path.dirname(catalogPath)
  const backupDir = path.join(storageDir, 'backups')
  const timestamp = checkedAt.replace(/[:.]/g, '-')
  const backupPath = path.join(backupDir, `products-pre-kimo-reconciliation-${timestamp}.json`)
  const temporaryPath = `${catalogPath}.tmp-${process.pid}`

  await fs.mkdir(backupDir, { recursive: true })
  await fs.writeFile(backupPath, original, 'utf8')
  try {
    await fs.writeFile(temporaryPath, `${JSON.stringify(reconciled, null, 2)}\n`, 'utf8')
    await fs.rename(temporaryPath, catalogPath)
  } catch (error) {
    await fs.rm(temporaryPath, { force: true })
    throw error
  }
  return backupPath
}

export async function run(args = process.argv.slice(2)) {
  if (args.some((argument) => !['--apply', '--dry-run'].includes(argument)) || (args.includes('--apply') && args.includes('--dry-run'))) {
    throw new Error('Use either --dry-run or --apply')
  }
  const apply = args.includes('--apply')
  const original = await fs.readFile(catalogPath, 'utf8')
  const currentCatalog = JSON.parse(original.replace(/^\uFEFF/, ''))
  const remoteProducts = await fetchAllKimoProducts()
  const checkedAt = new Date().toISOString()
  const reconciled = buildReconciledCatalog(currentCatalog, remoteProducts, checkedAt)
  console.log(JSON.stringify(reportCatalog(currentCatalog, reconciled, remoteProducts), null, 2))

  if (!apply) {
    console.log('Dry run only; no local catalog was changed. Pass --apply to back up and replace it.')
    return
  }

  const backupPath = await writeCatalog(original, reconciled, checkedAt)
  console.log(`Kimo catalog reconciled. Original catalog backed up to ${backupPath}`)
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  run().catch((error) => {
    console.error('Kimo catalog reconciliation failed; the catalog was not updated:', error)
    process.exitCode = 1
  })
}
