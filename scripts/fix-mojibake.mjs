// Mojibake repair — INFOGRA catalog
// Damage pattern: UTF-8 text was decoded as Windows-1252 and re-saved as UTF-8,
// producing sequences like "â„¢" (™), "Â®" (®), "Ã©" (é), "â€“" (–).
// Repair: encode the corrupted string back to cp1252 bytes, decode as UTF-8.
//
// Safeguards:
//  - only touches name/description fields
//  - only strings matching confident mojibake patterns
//  - rejects results containing U+FFFD or control chars
//  - verifies the fix is stable (fixing twice changes nothing)
//  - writes a backup before mutating
//
// Usage: node scripts/fix-mojibake.mjs [--apply]
import fs from 'fs'
import path from 'path'
import iconv from 'iconv-lite'

const FILE = path.resolve('data/storage/products.json')
const apply = process.argv.includes('--apply')
const FIELDS = ['name', 'description']

// Confident mojibake indicators (cp1252-misread UTF-8 sequences).
// Written with explicit escapes to avoid encoding ambiguity.
const MOJIBAKE_RE = new RegExp(
  [
    // â + € + cp1252-high char  (e.g. â„¢ â€œ â€“ â€” â€¦ â€™ â‚¬)
    // â + € prefix — tryRepair validates the decoded output anyway
    '\\u00E2\\u20AC[\\s\\S]',
    // Â + second byte (U+0080–U+00BF)
    '\\u00C2[\\u0080-\\u00BF]',
    // Ã + second byte (U+0080–U+00BF)
    '\\u00C3[\\u0080-\\u00BF]',
    // literal C1 controls left by cp1252-undefined bytes
    '[\\u0080-\\u009F]',
  ].join('|')
)

function tryRepair(value) {
  if (typeof value !== 'string' || value.length === 0) return { changed: false }
  if (!MOJIBAKE_RE.test(value) && !/[\u0080-\u009F]/.test(value)) return { changed: false }

  // Build cp1252 bytes manually: chars <= 0xFF map to their code point byte
  // (correct for latin1 range AND for C1 controls which represent raw bytes);
  // chars > 0xFF (€, „, ™, œ, –, —, quotes…) go through iconv's cp1252 table.
  const bytes = []
  let ok = true
  for (const ch of value) {
    const cp = ch.codePointAt(0)
    if (cp <= 0xFF) {
      bytes.push(cp)
    } else {
      const enc = iconv.encode(ch, 'win1252')
      // iconv maps unrepresentable chars (e.g. Arabic) to '?' — reject rather
      // than silently corrupt legitimate non-cp1252 text.
      if (enc.length !== 1 || (enc[0] === 0x3f && ch !== '?')) { ok = false; break }
      bytes.push(enc[0])
    }
  }
  if (!ok) return { changed: false, reason: 'encode_failed' }

  const decoded = iconv.decode(Buffer.from(bytes), 'utf8')

  // Reject if decode produced replacement chars or control characters
  if (decoded.includes('�') || /[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(decoded)) {
    return { changed: false, reason: 'unsafe_decode' }
  }
  // Reject if result still contains mojibake markers (partial corruption)
  if (MOJIBAKE_RE.test(decoded)) return { changed: false, reason: 'residual_mojibake' }
  // Must actually differ
  if (decoded === value) return { changed: false }

  return { changed: true, value: decoded }
}

const data = JSON.parse(fs.readFileSync(FILE, 'utf8'))
const products = data.products || data

const backupPath = path.join(path.dirname(FILE), `products.backup-pre-mojibake-${Date.now()}.json`)
fs.writeFileSync(backupPath, JSON.stringify(data, null, 2))
console.log('Backup written:', backupPath)

let identified = 0
let repaired = 0
let skipped = 0
const samples = []
const skippedSamples = []

for (const p of products) {
  let productChanged = false
  for (const field of FIELDS) {
    const original = p[field]
    if (typeof original !== 'string') continue
    const result = tryRepair(original)
    if (result.changed) {
      identified++
      if (apply) p[field] = result.value
      repaired++
      productChanged = true
      if (samples.length < 15) samples.push({ id: p.id, field, before: original.slice(0, 90), after: result.value.slice(0, 90) })
    } else if (MOJIBAKE_RE.test(original) || /[\u0080-\u009F]/.test(original)) {
      skipped++
      if (skippedSamples.length < 10) skippedSamples.push({ id: p.id, field, reason: result.reason || 'no_change', text: original.slice(0, 90) })
    }
  }
  void productChanged
}

console.log(JSON.stringify({
  apply,
  totalProducts: products.length,
  fieldsIdentified: identified,
  fieldsRepaired: repaired,
  fieldsSkipped: skipped,
}, null, 2))
console.log('--- samples ---')
samples.forEach((s) => console.log(`[${s.field}] ${s.id}\n  - ${s.before}\n  + ${s.after}`))
if (skippedSamples.length) {
  console.log('--- skipped (need manual review) ---')
  skippedSamples.forEach((s) => console.log(`[${s.field}] ${s.id} (${s.reason}): ${s.text}`))
}

if (apply) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2))
  console.log('WRITTEN', FILE)
} else {
  console.log('DRY RUN — pass --apply to write changes')
}
