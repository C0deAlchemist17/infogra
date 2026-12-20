// Plain-JS mirror of the authoritative TS rules used by the Next.js app:
//   - lib/pricing/policy.ts        → applyKimoPriceRule / isUsedPriceCondition
//   - lib/catalog/departments.ts   → classifyDepartment
// Keep the three files in sync. lib/pricing/policy.test.ts verifies the TS
// side against the spec table; scripts/migrate-store-v2.ts uses the TS side.

export const PRICE_RULES_VERSION = 'KIMO_PRICE_RULES_V1'
export const USED_PRICE_MULTIPLIER = 1.05

const USED_CONDITIONS = new Set(['used', 'refurbished', 'open box', 'second hand', 'pre owned', 'pre-owned'])

export function normalizeConditionLabel(condition) {
  return String(condition || '').trim().toLowerCase().replace(/[_-]+/g, ' ')
}

export function isUsedPriceCondition(condition) {
  if (typeof condition !== 'string') return false
  return USED_CONDITIONS.has(normalizeConditionLabel(condition))
}

function nameSuggestsUsed(name) {
  return /\b(?:used|second[\s-]?hand|pre[\s-]?owned)\b|مستعمل(?:ة)?/i.test(String(name || ''))
}

export function effectiveCondition(product) {
  if (nameSuggestsUsed(product?.name)) return 'used'
  const c = normalizeConditionLabel(product?.condition)
  if (c === 'second hand' || c === 'pre owned') return 'used'
  return c
}

export function roundHalfUp(n) {
  return Math.floor(n + 0.5)
}

/**
 * KIMO_PRICE_RULES_V1 — always computed from the source price.
 * Returns { status:'ok', rule, displayPrice, exactPrice, ... }
 *      or { status:'review', reason }.
 */
export function applyKimoPriceRule(sourcePrice, condition) {
  if (typeof sourcePrice !== 'number' || !isFinite(sourcePrice) || sourcePrice <= 0) {
    return { status: 'review', reason: 'missing-source-price' }
  }
  const used = isUsedPriceCondition(condition) || isUsedPriceCondition(effectiveCondition({ condition }))
  if (used) {
    const exactPrice = Math.round(sourcePrice * USED_PRICE_MULTIPLIER * 100) / 100
    return { status: 'ok', rule: 'used-5pct', sourcePrice, adjustment: 0, usedMarkup: USED_PRICE_MULTIPLIER, exactPrice, displayPrice: roundHalfUp(exactPrice) }
  }
  const c = normalizeConditionLabel(condition)
  if (c !== 'new' && c !== '') return { status: 'review', reason: 'unknown-condition', sourcePrice }
  if (sourcePrice === 100) return { status: 'review', reason: 'new-exactly-100', sourcePrice }
  if (sourcePrice > 100) {
    return { status: 'ok', rule: 'new-plus-100', sourcePrice, adjustment: 100, usedMarkup: 1, exactPrice: sourcePrice + 100, displayPrice: sourcePrice + 100 }
  }
  return { status: 'ok', rule: 'new-plus-50', sourcePrice, adjustment: 50, usedMarkup: 1, exactPrice: sourcePrice + 50, displayPrice: sourcePrice + 50 }
}

// ---- Department classification (mirror of lib/catalog/departments.ts) ----

const norm = (s) => String(s ?? '').toLowerCase()

const SUBCATEGORY_DEPTS = {
  'laptops>used laptop': 'laptops', 'laptops>laptop bag': 'laptops', 'laptops>laptops': 'laptops',
  'laptops>laptop keyboard': 'laptops', 'laptops>laptop cooling pad': 'laptops', 'laptops>laptop cooling': 'laptops',
  'laptops>laptop fan': 'laptops', 'laptops>laptop flat': 'laptops', 'laptops>laptop hinges': 'laptops',
  'laptops>laptop housing': 'laptops', 'laptops>laptop monitor': 'laptops', 'laptops>sleeves': 'laptops',
  'laptops>laptop sleeves': 'laptops', 'laptops>laptop socket': 'laptops', 'laptops>laptop speaker': 'laptops',
  'laptops>laptop sticker': 'laptops', 'laptops>safety lock': 'laptops', 'laptops>charger cable': 'laptops',
  'laptops>controller': 'other',
  'spare-parts>laptop battery': 'laptops',
  'phones>mobile phone': 'mobile', 'phones>tablets': 'mobile', 'phones>smart watches & bands': 'mobile',
  'phones>watch accessories': 'mobile', 'phones>phone screen protector': 'mobile', 'phones>cases & covers': 'mobile',
  'phones>mobile holder': 'mobile', 'phones>phone car accessories': 'mobile', 'phones>phone gaming accessories': 'mobile',
  'phones>touch screen pen': 'mobile',
  'monitors>phone screen protector': 'mobile',
  'headsets>earbuds': 'mobile', 'headsets>earphones': 'mobile', 'headsets>headset': 'mobile',
  'headsets>over-ear headphones': 'mobile', 'headsets>bluetooth': 'mobile', 'headsets>airpods cover': 'mobile',
  'headsets>headphone stand': 'mobile', 'headsets>microphone': 'computers', 'headsets>webcam': 'computers',
  'storage>mobile rack': 'other', 'storage>console': 'other',
  "desktops>men's": 'other', 'desktops>mobile holder': 'mobile',
  'cases>computer case': 'computers', 'cooling>internal fans & cooling system': 'computers',
  'graphics-cards>used graphics card': 'computers', 'graphics-cards>graphics card': 'computers',
  'graphics-cards>used workstation pc': 'computers', 'ram>used tower pc': 'computers',
  'ram>used workstation pc': 'computers', 'ram>ram': 'computers', 'storage>used tower pc': 'computers',
  'processors>used workstation pc': 'computers', 'desktops>used desktop pc': 'computers',
  'desktops>used all in one': 'computers', 'desktops>used workstation pc': 'computers',
  'desktops>all in one': 'computers', 'desktops>desktop pc': 'computers', 'desktops>used lan card': 'computers',
  'desktops>chargers': 'computers', 'desktops>fans': 'computers', 'desktops>reader': 'computers',
  'monitors>used monitor': 'computers', 'monitors>monitor': 'computers', 'monitors>monitor splitter': 'computers',
  'monitors>cashier monitor': 'computers', 'monitors>laptop charger': 'laptops', 'monitors>console': 'other',
  'monitors>interactive whiteboard': 'other', 'monitors>smart door lock': 'other', 'monitors>smart home': 'other',
  'monitors>televisions': 'other', 'monitors>body fat monitors': 'other', 'monitors>freezer': 'other',
  'monitors>photo & video accessories': 'other', 'monitors>mugs': 'other', 'monitors>covers': 'review', 'monitors>?': 'review',
}

const ACCESSORY_SUBCATS = {
  'cases & covers': 'mobile', 'covers': 'review', 'power bank': 'mobile', 'mobile holder': 'mobile',
  'phone screen protector': 'mobile', 'phone car accessories': 'mobile', 'phone gaming accessories': 'mobile',
  'chargers': 'mobile', 'charger': 'mobile', 'ghargers': 'mobile', 'charger cables': 'mobile',
  'data cable': 'mobile', 'aux cables': 'mobile', 'memory card': 'mobile', 'crossbody bag': 'other',
  'laptop bag': 'laptops', 'laptop charger': 'laptops', 'laptop charger cable': 'laptops',
  'laptop battery': 'laptops', 'laptop stand': 'laptops',
  'monitor cable': 'computers', 'ethernet cable': 'computers', 'rj45 ethernet': 'computers', 'hub': 'computers',
  'lan card': 'computers', 'network rack': 'computers', 'range extender': 'computers', 'patch cord': 'computers',
  'patch panel': 'computers', 'rj tool & punch down tool': 'computers', 'connecting solutions': 'computers',
  'connecting solutions network': 'computers', 'usb cable': 'computers', 'converters & connectors': 'computers',
  'mouse pad': 'computers', 'gamepad': 'other', 'racing wheel': 'other', 'controller': 'other', 'console': 'other',
  'webcam': 'computers', 'usb sound card': 'computers', 'power strip & plug': 'computers',
  'extension cable': 'computers', 'power cable': 'computers', 'used computer cables': 'computers',
  'cable management': 'computers', 'tester & buzzer': 'computers', 'tools & home improvement': 'computers',
  'keystone': 'computers', 'faceplate': 'computers', 'adsl splitter': 'computers', 'poe splitter': 'computers',
  'extender': 'computers', 'reader': 'computers', 'presenter': 'computers', 'lcd cleaner & spray': 'computers',
  'battery tester': 'computers', 'cd & dvd': 'computers',
  'photo & video accessories': 'other', 'cameras': 'other', 'camera accessories': 'other',
  'household batteries': 'other', 'tv stand': 'other', 'televisions': 'other', 'projector': 'other',
  'projector holder ceiling mount': 'other', 'smart board & projector screen': 'other',
  'streaming media players': 'other', 'ip phone': 'other', 'telephones': 'other', 'intercom': 'other',
  'smart door lock': 'other', 'smart home': 'other', 'airtag': 'mobile', 'money counter': 'other',
  'cash drawer': 'other', 'card fingerprint': 'other', 'attendance and leave device': 'other',
  'calculators': 'other', 'chair': 'other', 'iron table': 'other', 'ladder': 'other', 'drying rack': 'other',
  'mugs': 'other', 'water bottles': 'other', 'water dispensers': 'other', 'water filters & cartirdges': 'other',
  'water heaters': 'other', 'water proof box': 'other', 'roll & sticker': 'other', 'scooters': 'other',
  'robot spacewalker': 'other', 'games': 'other', 'luggage scale': 'other', 'lighting': 'other', 'fans': 'other',
  'air circulation fan': 'other', 'air coolers': 'other', 'air purifier': 'other', 'exhaust fans': 'other',
  'rack fan': 'computers', 'rack shelf': 'computers', 'back box': 'computers', 'electrical conduit': 'computers',
  'electrical insulation tape': 'computers', 'power line': 'computers', 'coaxial cables': 'computers',
  'coaxial connectors': 'computers', 'lnb': 'computers', 'telephone cable': 'computers',
  "men's": 'other', 'air styler': 'other', 'hair brushes': 'other', 'hair dryers': 'other',
  'hair straightener': 'other', 'epilator': 'other', 'toothbrushes': 'other', 'lint remover': 'other',
  'massage gun': 'other', 'air fryers': 'other', 'blender': 'other', 'kettles': 'other', 'choppers': 'other',
  'cookers': 'other', 'cotton candy maker': 'other', 'hand blender': 'other', 'hand mixer': 'other',
  'ice cream maker': 'other', 'microwaves': 'other', 'sandwich makers & electric grills': 'other',
  'accessories': 'review', '?': 'review',
}

const CATEGORY_DEFAULTS = {
  laptops: 'laptops', desktops: 'computers', 'graphics-cards': 'computers', processors: 'computers',
  motherboards: 'computers', ram: 'computers', 'power-supplies': 'computers', cooling: 'computers',
  cases: 'computers', keyboards: 'computers', mice: 'computers', monitors: 'computers',
  storage: 'computers', printers: 'computers', 'routers-networking': 'computers',
  'spare-parts': 'computers', software: 'other', phones: 'mobile', headsets: 'mobile',
  'home-appliances': 'other', speakers: 'other', 'security-systems': 'other', accessories: 'other',
}

export function classifyDepartment(product) {
  const name = norm(product?.name)
  if (/\b(2in1|2-in-1|detachable|tablet|ipad)\b/.test(name) && !/\b(graphic|drawing|laptop)\b/.test(name)) return 'mobile'
  if (/\b(earbuds?|earphones?|headphones?|headset|airpods?)\b/.test(name)) {
    return /\b(pc|computer|desktop|playstation|ps4|ps5|xbox|studio|streaming|podcast|microphone)\b/.test(name) ? 'computers' : 'mobile'
  }
  if (/\b(hand ?bag|handbag|tote|clutch|wallet|purse|crossbody)\b/.test(name) && !/\blaptop\b/.test(name)) return 'other'
  if (/\bpower\s?bank\b/.test(name)) return 'mobile'
  if (/\b(phone|mobile|iphone|ipad|tablet|samsung galaxy|xiaomi|huawei|oppo|vivo|tecno|infinix|realme|oneplus|honor|nokia)\b.*\b(case|cover|holder|protector|glass|charger|cable|band|strap)\b/.test(name)) return 'mobile'
  if (/\b(phone screen protector|screen protector for|tempered glass)\b/.test(name)) return 'mobile'
  if (/\bsmart\s?watch|smartband|watch band|watch strap\b/.test(name)) return 'mobile'
  if (/\blaptop\b/.test(name) && /\b(battery|charger|bag|sleeve|stand|cooling|screen|keyboard|hinge|housing|fan|cover|skin|sticker|lock|speaker|socket|parts?)\b/.test(name)) return 'laptops'
  if (/\blaptops?\b/.test(name)) return 'laptops'
  if (/\b(tablet|ipad)\b/.test(name) && !/\b(graphic|drawing)\b/.test(name)) return 'mobile'
  if (/\b(desktop|tower|workstation|all[- ]in[- ]one|\baio\b|gaming pc|pc build|motherboard|graphics card|video card|\bgpu\b|processor|\bcpu\b|ram\b|ssd|hard disk|\bhdd\b|nvme|power supply|computer case|pc case|monitor|keyboard|mouse|microphone|webcam|headset|earbuds|earphones|headphones|cooling|thermal|ups\b|network|router|switch|access point|ethernet|patch|rack|printer|scanner|projector|console|controller|gamepad|memory card|flash drive|card reader|nas\b)\b/.test(name)) {
    if (/\b(monitor|keyboard|mouse|microphone|headset|earbuds|earphones|headphones|webcam|printer|scanner|projector|network|router|switch|ethernet|patch cord|rack|power supply|ssd|hard disk|ram|motherboard|graphics card|processor|cpu|gpu|cooling|thermal|computer case|pc case|all[- ]in[- ]one|workstation|desktop|tower)\b/.test(name)) return 'computers'
  }
  const cat = norm(product?.category)
  const sub = norm(product?.subcategory)
  const key = `${cat}>${sub}`
  if (SUBCATEGORY_DEPTS[key]) return SUBCATEGORY_DEPTS[key]
  if (cat === 'accessories' && ACCESSORY_SUBCATS[sub]) return ACCESSORY_SUBCATS[sub]
  return CATEGORY_DEFAULTS[cat] ?? 'other'
}
