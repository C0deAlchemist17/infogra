#!/usr/bin/env node
/**
 * Second-pass mojibake repair for products.json.
 * Targeted replacements only — known Windows-1252-as-UTF8 sequences.
 * Usage: node scripts/fix-mojibake-remaining.mjs          (dry-run)
 *        node scripts/fix-mojibake-remaining.mjs --apply  (write, with backup)
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const FILE = path.join(__dirname, '..', 'data', 'storage', 'products.json')
const APPLY = process.argv.includes('--apply')

const MAP = [
  ['â„¢', '™'],
  ['Â®', '®'],
  ['Ã—', '×'],
  ['Ãœ', 'Ü'],
  ['Ã¤', 'ä'],
  ['Ã©', 'é'],
  ['Ã¨', 'è'],
  ['Ã§', 'ç'],
  ['â€“', '–'],
  ['â€”', '—'],
  ['â€™', '’'],
  ['â€˜', '‘'],
  ['â€œ', '“'],
  ['â€\x9d', '”'],
  ['â€\x9c', '“'],
  ['â€¢', '•'],
  ['â€³', '″'],
  ['â€²', '′'],
  ['â€‹', '‹'],
  ['â€›', '›'],
  ['â€§', '§'],
  ['Â°', '°'],
  ['Ã¸', 'ø'],
  ['Ã¸', 'ø'],
]

const data = JSON.parse(fs.readFileSync(FILE, 'utf8'))

function repairString(s) {
  let out = s
  for (const [bad, good] of MAP) out = out.split(bad).join(good)
  return out
}

function looksDamaged(s) {
  return /Ã.|â€|â„¢|Â[°®]/.test(s)
}

let fieldsChanged = 0
let productsTouched = 0
const samples = []

function walk(value, onString) {
  if (typeof value === 'string') return onString(value)
  if (Array.isArray(value)) return value.map((v) => walk(v, onString))
  if (value && typeof value === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(value)) out[k] = walk(v, onString)
    return out
  }
  return value
}

for (const p of data.products) {
  let touched = false
  const before = JSON.stringify(p)
  const repaired = walk(p, (s) => {
    if (!looksDamaged(s)) return s
    const r = repairString(s)
    if (r !== s) {
      fieldsChanged++
      touched = true
      if (samples.length < 15) samples.push([s.slice(0, 90), r.slice(0, 90)])
    }
    return r
  })
  if (touched) {
    productsTouched++
    Object.assign(p, repaired)
    void before
  }
}

console.log(`Products touched: ${productsTouched}, string fields repaired: ${fieldsChanged}`)
samples.forEach(([a, b]) => console.log(`  ${a}\n  -> ${b}`))

// Verify nothing damaged remains
const remain = data.products.filter((p) => looksDamaged(JSON.stringify(p)))
console.log(`Products still containing mojibake markers: ${remain.length}`)
remain.slice(0, 10).forEach((p) => console.log('  REMAIN:', (p.name || '').slice(0, 90)))

if (!APPLY) {
  console.log('\nDRY RUN — re-run with --apply')
  process.exit(0)
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-')
const backup = FILE.replace(/\.json$/, `.backup-pre-mojibake2-${stamp}.json`)
fs.copyFileSync(FILE, backup)
fs.writeFileSync(FILE, JSON.stringify(data, null, 2))
console.log(`\nAPPLIED. Backup: ${backup}`)
