// One-shot store migration: KIMO_PRICE_RULES_V1 pricing + department classification.
// Idempotent — always derives prices from sourceMetadata.sourcePrice and
// departments from deterministic rules, so re-runs never compound markups.
// Run: npx ts-node --compiler-options '{"module":"commonjs"}' scripts/migrate-store-v2.ts
import * as fs from 'fs'
import * as path from 'path'
import { classifyDepartment, Department } from '../lib/catalog/departments'
import { enforcePricePolicy } from '../lib/pricing/policy'

const FILE = path.join(__dirname, '..', 'data', 'storage', 'products.json')
const REPORT = path.join(__dirname, '..', 'data', 'storage', 'store-v2-report.json')

interface Product {
  id: string
  name: string
  category?: string
  subcategory?: string
  price?: number | null
  originalPrice?: number | null
  condition?: string
  department?: string
  departmentReview?: string | null
  priceReview?: string | null
  [k: string]: unknown
}

const data = JSON.parse(fs.readFileSync(FILE, 'utf8'))
const products: Product[] = data.products

const deptCounts: Record<string, number> = {}
const reviewReasons: Record<string, number> = {}
const priceReviewReasons: Record<string, number> = {}
let priceChanged = 0
let deptChanged = 0
const reviewSamples: { id: string; name: string; reason: string }[] = []
const priceReviewSamples: { id: string; name: string; reason: string }[] = []

for (const p of products) {
  // --- Department classification ---
  const dept: Department = classifyDepartment(p)
  const prevDept = p.department
  if (dept !== prevDept) deptChanged++
  p.department = dept === 'other' ? undefined : dept
  if (dept === 'review') {
    const reason = `unclassified:${p.category}>${p.subcategory}`
    p.departmentReview = reason
    reviewReasons[reason] = (reviewReasons[reason] || 0) + 1
    if (reviewSamples.length < 200) reviewSamples.push({ id: p.id, name: p.name, reason })
  } else {
    p.departmentReview = null
  }
  if (dept === 'other') p.department = undefined // stays in extra categories only
  deptCounts[dept] = (deptCounts[dept] || 0) + 1

  // --- Pricing (always from sourceMetadata.sourcePrice) ---
  const before = p.price
  const updated = enforcePricePolicy(p as any) as Product
  Object.assign(p, updated)
  if (p.price !== before) priceChanged++
  if (p.priceReview) {
    priceReviewReasons[p.priceReview] = (priceReviewReasons[p.priceReview] || 0) + 1
    if (priceReviewSamples.length < 200) priceReviewSamples.push({ id: p.id, name: p.name, reason: p.priceReview })
  }
}

data.metadata = {
  ...(data.metadata || {}),
  storeVersion: 'v2',
  pricingRules: 'KIMO_PRICE_RULES_V1',
  migratedAt: new Date().toISOString(),
  totalProducts: products.length,
}

fs.writeFileSync(FILE, JSON.stringify(data, null, 2))
fs.writeFileSync(REPORT, JSON.stringify({
  migratedAt: new Date().toISOString(),
  totalProducts: products.length,
  departments: deptCounts,
  priceChanged,
  deptChanged,
  classificationReview: { total: Object.values(reviewReasons).reduce((a, b) => a + b, 0), reasons: reviewReasons, samples: reviewSamples },
  priceReview: { total: Object.values(priceReviewReasons).reduce((a, b) => a + b, 0), reasons: priceReviewReasons, samples: priceReviewSamples },
}, null, 2))

console.log('Departments:', deptCounts)
console.log('priceChanged:', priceChanged, 'deptChanged:', deptChanged)
console.log('classificationReview:', Object.values(reviewReasons).reduce((a, b) => a + b, 0))
console.log('priceReview:', Object.values(priceReviewReasons).reduce((a, b) => a + b, 0), priceReviewReasons)
