import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const KIMO = 'Kimo Store'
const SUPPLIERS = [KIMO]
const PAGE_DELAY_MS = 1000
const KIMO_PAGE_SIZE = 250
const MAX_KIMO_PAGES = 100
const USER_AGENT = 'Infogra inventory availability sync/1.0'
const catalogPath = path.join(process.cwd(), 'data', 'storage', 'products.json')

const pause = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds))

export function getSupplierSlug(sourceUrl, supplier) {
  const url = new URL(sourceUrl)
  const expectedHost = supplier === KIMO ? 'kimostore.net' : null
  const expectedPath = supplier === KIMO ? 'products' : null
  if (!expectedHost || url.hostname.toLowerCase() !== expectedHost) {
    throw new Error(`Unexpected source host for ${supplier}`)
  }

  const segments = url.pathname.split('/').filter(Boolean)
  const markerIndex = segments.lastIndexOf(expectedPath)
  const slug = markerIndex >= 0 ? segments[markerIndex + 1] : undefined
  if (!slug) throw new Error(`Missing product slug for ${supplier}`)
  return decodeURIComponent(slug).toLowerCase()
}

export function getKimoAvailability(variants) {
  if (!Array.isArray(variants) || variants.length === 0 || variants.some((variant) => typeof variant?.available !== 'boolean')) {
    throw new Error('Kimo product has incomplete variant availability')
  }
  return variants.some((variant) => variant.available)
}

export function reconcileSupplierAvailability(products, availability, checkedAt) {
  const totals = Object.fromEntries(SUPPLIERS.map((supplier) => [supplier, {
    localProducts: 0,
    matched: 0,
    inStock: 0,
    outOfStock: 0,
    notListed: 0,
  }]))

  for (const product of products) {
    const supplier = product.sourceMetadata?.source
    if (!SUPPLIERS.includes(supplier)) continue
    const stats = totals[supplier]
    stats.localProducts++

    const slug = getSupplierSlug(product.sourceMetadata?.sourceUrl || '', supplier)
    const supplierIndex = availability[supplier]
    const listed = supplierIndex.has(slug)
    const inStock = listed ? supplierIndex.get(slug) : false
    if (listed) stats.matched++
    if (inStock) stats.inStock++
    else if (listed) stats.outOfStock++
    else stats.notListed++

    product.stock = inStock ? Math.max(1, Number(product.stock) || 0) : 0
    product.sourceMetadata.availabilityStatus = inStock
      ? 'in-stock'
      : listed ? 'out-of-stock' : 'not-listed'
    product.sourceMetadata.availabilityCheckedAt = checkedAt
    if (product.status !== 'archived') product.status = inStock ? 'active' : 'out-of-stock'
  }

  return totals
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
      if (!response.ok) throw new Error(`Supplier request failed with HTTP ${response.status}: ${url}`)
      return { data: await response.json(), headers: response.headers }
    } catch (error) {
      if (attempt === 3 || (error instanceof Error && error.message.startsWith('Supplier request failed'))) throw error
      await pause(1000 * (2 ** attempt))
    } finally {
      clearTimeout(timeout)
    }
  }
  throw new Error('Supplier request failed after retries')
}

function addAvailability(index, slug, available, supplier) {
  if (!slug || typeof slug !== 'string') throw new Error(`${supplier} listing is missing its product slug`)
  const key = slug.toLowerCase()
  if (index.has(key)) throw new Error(`${supplier} returned a duplicate product slug; scan is not safe to apply`)
  index.set(key, available)
}

async function fetchKimoAvailability() {
  const availability = new Map()
  let pageCount = 0
  let complete = false

  for (let page = 1; page <= MAX_KIMO_PAGES; page++) {
    if (page > 1) await pause(PAGE_DELAY_MS)
    const { data } = await fetchJson(`https://kimostore.net/products.json?limit=${KIMO_PAGE_SIZE}&page=${page}`)
    if (!Array.isArray(data?.products)) throw new Error('Kimo returned an unexpected catalog response')

    for (const product of data.products) {
      addAvailability(availability, product.handle, getKimoAvailability(product.variants), KIMO)
    }
    pageCount = page
    console.log(`Kimo Store: scanned page ${page} (${data.products.length} products)`)
    if (data.products.length < KIMO_PAGE_SIZE) {
      complete = true
      break
    }
  }

  if (!complete) throw new Error(`Kimo scan exceeded the ${MAX_KIMO_PAGES}-page safety limit`)
  return { availability, pageCount, apiProducts: availability.size }
}

async function run() {
  const original = await fs.readFile(catalogPath, 'utf8')
  const catalog = JSON.parse(original.replace(/^\uFEFF/, ''))
  if (!Array.isArray(catalog.products) || catalog.products.length === 0) {
    throw new Error('Local product catalog is empty or malformed')
  }

  const localCounts = Object.fromEntries(SUPPLIERS.map((supplier) => [supplier, 0]))
  const localSlugs = Object.fromEntries(SUPPLIERS.map((supplier) => [supplier, new Set()]))
  for (const product of catalog.products) {
    const supplier = product.sourceMetadata?.source
    if (!SUPPLIERS.includes(supplier)) continue
    const slug = getSupplierSlug(product.sourceMetadata?.sourceUrl || '', supplier)
    if (localSlugs[supplier].has(slug)) throw new Error(`Local ${supplier} catalog contains duplicate source slugs`)
    localSlugs[supplier].add(slug)
    localCounts[supplier]++
  }
  if (SUPPLIERS.some((supplier) => localCounts[supplier] === 0)) {
    throw new Error('Expected Kimo products before starting the scan')
  }

  const kimo = await fetchKimoAvailability()
  const checkedAt = new Date().toISOString()
  const totals = reconcileSupplierAvailability(catalog.products, {
    [KIMO]: kimo.availability,
  }, checkedAt)

  for (const supplier of SUPPLIERS) {
    if (totals[supplier].localProducts !== localCounts[supplier]) {
      throw new Error(`Local ${supplier} count changed while validating the stock scan`)
    }
  }

  const kimoSummary = { ...kimo, ...totals[KIMO] }
  delete kimoSummary.availability
  const report = {
    checkedAt,
    catalogProducts: catalog.products.length,
    suppliers: {
      [KIMO]: kimoSummary,
    },
  }
  console.log(JSON.stringify(report, null, 2))

  if (!process.argv.includes('--apply')) {
    console.log('Dry run only; no local inventory was changed. Pass --apply to write the verified results.')
    return
  }

  catalog.metadata = {
    ...catalog.metadata,
    lastUpdated: checkedAt,
    totalProducts: catalog.products.length,
  }
  const timestamp = checkedAt.replace(/[:.]/g, '-')
  const backupPath = path.join(path.dirname(catalogPath), `products.backup-stock-sync-${timestamp}.json`)
  const temporaryPath = `${catalogPath}.tmp-${process.pid}`
  await fs.writeFile(backupPath, original, 'utf8')
  await fs.writeFile(temporaryPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8')
  try {
    await fs.rename(temporaryPath, catalogPath)
  } catch (error) {
    await fs.rm(temporaryPath, { force: true })
    throw error
  }
  console.log(`Verified supplier availability applied. Original catalog backed up to ${backupPath}`)
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  run().catch((error) => {
    console.error('Supplier stock sync failed; the catalog was not updated:', error)
    process.exitCode = 1
  })
}
