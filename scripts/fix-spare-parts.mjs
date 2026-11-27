// Reclassify laptop/desktop spare & repair parts into a standalone 'spare-parts' category.
// Moves internal components (keyboards, housings, hinges, flats, batteries, fans, internal
// speakers, etc.) out of 'accessories'/'speakers'; internal SSDs found go to 'storage'.
import fs from 'fs'
import path from 'path'

const FILE = path.join(process.cwd(), 'data/storage/products.json')
const data = JSON.parse(fs.readFileSync(FILE, 'utf8'))

const PART = /internal|housing|hinges?|bezel|assembly|digitizer|touchpad|palmrest|bottom case|top cover|back cover|lcd cable|power board|dc jack|hinge cover|screen cable|laptop flat|laptop keyboard|laptop battery|laptop speaker|laptop fan|laptop heatsink|replacement part|spare part|motherboard for|ram for laptop|antenna for|wifi card for|webcam for|fingerprint for|card reader for|optical drive|dvd rw|bluray|hinges cover/i
const CABLE = /cable/i
const STORAGE = /ssd|hdd|hard drive|nvme|m\.2|solid state/i
const SOURCE_CATS = new Set(['accessories', 'speakers'])

const backup = FILE.replace('.json', `.backup-pre-spare-parts-${Date.now()}.json`)
fs.writeFileSync(backup, JSON.stringify(data, null, 2))

let toParts = 0, toStorage = 0
const moved = []
for (const p of data.products) {
  if (!SOURCE_CATS.has(p.category)) continue
  const name = p.name || ''
  if (CABLE.test(name) || !PART.test(name)) continue
  if (STORAGE.test(name)) {
    p.category = 'storage'
    if (Array.isArray(p.categories)) p.categories = p.categories.map(c => c === 'accessories' || c === 'speakers' ? 'storage' : c)
    toStorage++
  } else {
    p.category = 'spare-parts'
    if (Array.isArray(p.categories)) p.categories = p.categories.map(c => c === 'accessories' || c === 'speakers' ? 'spare-parts' : c)
    toParts++
  }
  moved.push(`${p.category} <- ${name.slice(0, 80)}`)
}

fs.writeFileSync(FILE, JSON.stringify(data, null, 2))
console.log(`backup: ${backup}`)
console.log(`moved to spare-parts: ${toParts}`)
console.log(`moved to storage: ${toStorage}`)
console.log(`total products: ${data.products.length}`)
