#!/usr/bin/env node
/**
 * Fix product misclassifications in data/storage/products.json
 * Usage: node scripts/fix-misclassifications.mjs          (dry-run)
 *        node scripts/fix-misclassifications.mjs --apply  (write, with backup)
 * Preserves id, price, images, stock and sourceMetadata. Sets previousCategory.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const FILE = path.join(__dirname, '..', 'data', 'storage', 'products.json')
const APPLY = process.argv.includes('--apply')

const data = JSON.parse(fs.readFileSync(FILE, 'utf8'))
const products = data.products

const moves = []
const move = (p, to, rule) => {
  if (p.category === to) return
  moves.push({ id: p.id, name: p.name, from: p.category, to, rule })
}

// --- Rule sets -----------------------------------------------------------

// Real printer machines (not toner/cartridges/drums/spare parts)
const PRINTER_MACHINE = /(laserjet|deskjet|smart tank|ecotank|inkjet|laser printer|all-in-one printer|thermal printer|label printer|dot matrix|3d printer|\bprinter\b)/i
const PRINTER_SUPPLY = /(toner|cartridge|drum|ink\b|paper|ribbon|label tape|maintenance kit|fuser|transfer kit|waste toner|cable|cord|wire|adapter|usb hub)/i

// Motherboards: explicit name or brand+chipset code
const MOTHERBOARD_NAME = /mother\s?board/i
const CHIPSET = /\b(Z890|B860|B850|X870E?|B650E?|A620|B550E?|X570E?|A520|B450|A320|H610|B660|Z690|Z790|H570|Z590|Z490|B760|B460|H510|B560|H410|H110|H270|B250|Z270|Z170|B365|H310|A68|A320M|B450M|B550M|X570S|TRX40|X299|WRX80|WRX90)\b/i
const BOARD_BRAND = /(asus|gigabyte|msi|asrock|biostar|colorful|epox|evga)/i

// Clear audio devices only (exclude combos and PC peripherals bundles)
const HEADSET = /(headset|headse\b|headphones?|earbuds?|earphones?)/i
const HEADSET_EXCL = /(combo|mouse|keyboard|pad\b|controller|microphone only|mic\b)/i

// Laptop/desktop spare parts mistakenly in machine categories
const PART_IN_MACHINE = /(housing|hinges?|bezel|assembly|sticker|skin\b|bottom case|top cover|back cover|power board|dc jack|rubber feet|protective|for laptop|laptop flat|internal keyboard|battery cable|hinge cover|screen cable|lcd cable|digitizer|hinge bracket)/i
const hasMachineSpecs = /(core i[3579]|ryzen|\b\d+\s?gb ram|nvme|ssd\b.*gb|graphics|RTX|GTX|Radeon|Arc\b|watt)/i

// Home appliances (Kimo household line dumped into accessories)
const APPLIANCE = /(refrigerator|fridge|freezer|washing machine|dishwasher|\boven\b|stove|cooktop|microwave|air ?fryer|rice cooker|pressure cooker|coffee maker|espresso machine|kettle|toaster|steam iron|vacuum cleaner|air conditioner|dehumidifier|humidifier|meat grinder|mincer|shaver|epilator|hair dryer|water dispenser|water pump|generator|hand blender|juicer|stand mixer|deep fryer|sandwich maker|slow cooker|food processor|vegetable chopper|blender\b|induction cooker|bread maker|ice maker|portable fan|tower fan)/i
const APPLIANCE_EXCL = /(cpu|laptop|keyboard|cooler|amplifier|home theater|\bups\b|battery|charger|cable|fan for|cooling pad|webcam|monitor)/i

const applyRules = (p) => {
  const name = p.name || ''
  const cat = p.category

  if (cat === 'accessories') {
    // Core components dumped in accessories
    if (/(graphics card|geforce|radeon| quadro|\brtx ?\d|\bgtx ?\d|\brx ?\d{4}|\barc a\d)/i.test(name) && !/(holder|bracket|mount|riser|vertical|support|backplate)/i.test(name)) return 'graphics-cards'
    if (/(ryzen|core i[3579]|xeon|pentium|celeron|athlon|threadripper|\bfx-?\d{4})/i.test(name) && /processor|tray|cpu\b/i.test(name) && !/(fan|cooler|bracket|socket|paste)/i.test(name)) return 'processors'
    if (/(ram for (laptop|pc|desktop)|ddr[345].*\b(8|16|32|64|128)\s?gb|\b(8|16|32|64|128)\s?gb ddr)/i.test(name) && !/(tv box|android|phone|tablet|console)/i.test(name)) return 'ram'
    if (PRINTER_MACHINE.test(name) && !PRINTER_SUPPLY.test(name)) return 'printers'
    if ((MOTHERBOARD_NAME.test(name) || (CHIPSET.test(name) && BOARD_BRAND.test(name))) && !/battery|bios chip|sticker/i.test(name)) return 'motherboards'
    if (HEADSET.test(name) && !HEADSET_EXCL.test(name)) return 'headsets'
    if (APPLIANCE.test(name) && !APPLIANCE_EXCL.test(name)) return 'home-appliances'
    return null
  }
  if (cat === 'storage') {
    if (/\blaptop\b|\bnotebook\b/i.test(name) && !/ram|memory|ssd|hdd|hard drive|solid state|nvme/i.test(name)) return 'laptops'
    return null
  }
  if (cat === 'laptops') {
    if (/\bmonitor\b/i.test(name)) return 'monitors'
    if (PART_IN_MACHINE.test(name) && !hasMachineSpecs.test(name)) return 'accessories'
    return null
  }
  if (cat === 'desktops' || cat === 'phones') {
    if (PART_IN_MACHINE.test(name) && !hasMachineSpecs.test(name)) return 'accessories'
    return null
  }
  return null
}

for (const p of products) {
  const to = applyRules(p)
  if (to) move(p, to, 'rule')
}

// --- Report ---------------------------------------------------------------
const byRule = {}
for (const m of moves) {
  const k = `${m.from} -> ${m.to}`
  byRule[k] = (byRule[k] || 0) + 1
}
console.log(`Total moves: ${moves.length}`)
console.log(JSON.stringify(byRule, null, 2))

const samplePerTarget = {}
for (const m of moves) {
  const k = `${m.from} -> ${m.to}`
  samplePerTarget[k] = samplePerTarget[k] || []
  if (samplePerTarget[k].length < 8) samplePerTarget[k].push(`  ${m.name.slice(0, 80)}`)
}
for (const [k, list] of Object.entries(samplePerTarget)) {
  console.log(`\n${k}:`)
  list.forEach((l) => console.log(l))
}

// Suspicious: moved to home-appliances but name looks computer-ish
const sus = moves.filter((m) => m.to === 'home-appliances' && /laptop|pc |desktop|cpu|motherboard|ram|ssd/i.test(m.name))
if (sus.length) {
  console.log(`\nWARN: ${sus.length} appliance moves look computer-ish:`)
  sus.slice(0, 20).forEach((m) => console.log(`  ${m.name.slice(0, 80)}`))
}

if (!APPLY) {
  console.log('\nDRY RUN — no changes written. Re-run with --apply to write.')
  process.exit(0)
}

// --- Apply ----------------------------------------------------------------
const stamp = new Date().toISOString().replace(/[:.]/g, '-')
const backup = FILE.replace(/\.json$/, `.backup-pre-reclassify-${stamp}.json`)
fs.copyFileSync(FILE, backup)

let changed = 0
for (const p of products) {
  const to = applyRules(p)
  if (!to || p.category === to) continue
  p.previousCategory = p.category
  p.categoryUpdatedAt = new Date().toISOString()
  p.category = to
  changed++
}

// Slugs are composite 'category/name' metadata that is already stale for
// previously reclassified products and are NOT used for routing (routes use id).
// Leave them untouched to preserve uniqueness.
fs.writeFileSync(FILE, JSON.stringify(data, null, 2))
console.log(`\nAPPLIED: ${changed} products reclassified. Backup: ${backup}`)
