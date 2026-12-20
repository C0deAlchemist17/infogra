// DEPRECATED — superseded by KIMO_PRICE_RULES_V1 (see lib/pricing/policy.ts
// and scripts/kimo-rules.mjs). Running this would revert all prices to the
// old 2% uplift. Disabled intentionally.
console.error('This script is deprecated: pricing is now governed by KIMO_PRICE_RULES_V1. Use scripts/migrate-store-v2.ts instead.')
process.exit(1)
// INFOGRA_PRICE_UPLIFT_2_PERCENT_V1
// One-time, idempotent 2% price adjustment.
// new_price = price_before_uplift * 1.02  (NEVER current_price * 1.02 on re-run)
// Usage: node scripts/price-uplift-2pct.mjs [--apply]
import fs from 'fs'
import path from 'path'

const VERSION = 'INFOGRA_PRICE_UPLIFT_2_PERCENT_V1'
const FILE = path.resolve('data/storage/products.json')
const apply = process.argv.includes('--apply')

const data = JSON.parse(fs.readFileSync(FILE, 'utf8'))
const products = data.products || data

const already = products.filter((p) => p.priceUplift?.version === VERSION)
const pending = products.filter((p) => p.priceUplift?.version !== VERSION)

const round2 = (n) => Math.round(n * 100) / 100
const report = []
let totalBefore = 0
let totalAfter = 0
let skipped = 0

for (const p of pending) {
  const base = typeof p.priceBeforeUplift === 'number' ? p.priceBeforeUplift : p.price
  if (typeof base !== 'number' || base <= 0 || !isFinite(base)) {
    skipped++
    report.push({ id: p.id, name: p.name, action: 'SKIPPED_BAD_PRICE', price: p.price })
    continue
  }
  const newPrice = round2(base * 1.02)
  // originalPrice is the compare-at price: scale it from its own pre-uplift value
  const origBase = typeof p.originalPriceBeforeUplift === 'number' ? p.originalPriceBeforeUplift : p.originalPrice
  const newOrig = typeof origBase === 'number' && origBase > 0 ? round2(origBase * 1.02) : p.originalPrice

  totalBefore += base
  totalAfter += newPrice
  report.push({
    id: p.id,
    name: p.name,
    category: p.category,
    before: base,
    after: newPrice,
    originalPriceBefore: origBase,
    originalPriceAfter: newOrig,
  })

  if (apply) {
    p.priceBeforeUplift = base
    p.originalPriceBeforeUplift = origBase
    p.price = newPrice
    if (typeof p.originalPrice === 'number') p.originalPrice = newOrig
    p.priceUplift = { version: VERSION, appliedAt: new Date().toISOString(), factor: 1.02 }
  }
}

const summary = {
  version: VERSION,
  apply,
  totalProducts: products.length,
  alreadyApplied: already.length,
  toAdjust: pending.length - skipped,
  skipped,
  totalBefore: round2(totalBefore),
  totalAfter: round2(totalAfter),
  delta: round2(totalAfter - totalBefore),
  sample: report.slice(0, 10),
}
console.log(JSON.stringify(summary, null, 2))
if (apply) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2))
  console.log('WRITTEN', FILE)
}
