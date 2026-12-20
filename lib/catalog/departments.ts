// Store department classification — single source of truth.
// Departments: 'computers' | 'laptops' | 'mobile' | 'other' | 'review'
//
// 'other'  = legitimate catalog product that does not belong to the
//            three flagship departments (stays in extra store categories).
// 'review' = plausibly belongs to a department but cannot be classified
//            confidently — excluded from department pages until reviewed.

export type Department = 'computers' | 'laptops' | 'mobile' | 'other' | 'review'

const norm = (s: unknown) => String(s ?? '').toLowerCase()

function nameOf(p: { name?: unknown }): string {
  return norm(p.name)
}

// Classification is implemented in classifyDepartment() below as an
// ordered rule chain: name signals → (category > subcategory) map →
// category default → 'other'.

// (category, subcategory) → department. Checked after name rules.
// Subcategories not listed fall through to the category default.
const SUBCATEGORY_DEPTS: Record<string, Department> = {
  // laptops category — everything laptop-related
  'laptops>used laptop': 'laptops',
  'laptops>laptop bag': 'laptops',
  'laptops>laptops': 'laptops',
  'laptops>laptop keyboard': 'laptops',
  'laptops>laptop cooling pad': 'laptops',
  'laptops>laptop cooling': 'laptops',
  'laptops>laptop fan': 'laptops',
  'laptops>laptop flat': 'laptops',
  'laptops>laptop hinges': 'laptops',
  'laptops>laptop housing': 'laptops',
  'laptops>laptop monitor': 'laptops',
  'laptops>sleeves': 'laptops',
  'laptops>laptop sleeves': 'laptops',
  'laptops>laptop socket': 'laptops',
  'laptops>laptop speaker': 'laptops',
  'laptops>laptop sticker': 'laptops',
  'laptops>safety lock': 'laptops',
  'laptops>charger cable': 'laptops',
  'laptops>controller': 'other',
  // spare-parts that are laptop-specific
  'spare-parts>laptop battery': 'laptops',
  // phones category — devices & wearables & mobile accessories
  'phones>mobile phone': 'mobile',
  'phones>tablets': 'mobile',
  'phones>smart watches & bands': 'mobile',
  'phones>watch accessories': 'mobile',
  'phones>phone screen protector': 'mobile',
  'phones>cases & covers': 'mobile',
  'phones>mobile holder': 'mobile',
  'phones>phone car accessories': 'mobile',
  'phones>phone gaming accessories': 'mobile',
  'phones>touch screen pen': 'mobile',
  // monitors misfiled phone accessories
  'monitors>phone screen protector': 'mobile',
  // headsets → mobile audio accessories (except microphones → computers)
  'headsets>earbuds': 'mobile',
  'headsets>earphones': 'mobile',
  'headsets>headset': 'mobile',
  'headsets>over-ear headphones': 'mobile',
  'headsets>bluetooth': 'mobile',
  'headsets>airpods cover': 'mobile',
  'headsets>headphone stand': 'mobile',
  'headsets>microphone': 'computers',
  'headsets>webcam': 'computers',
  // storage oddballs
  'storage>mobile rack': 'other',
  'storage>console': 'other',
  // desktops misfiles
  'desktops>men\'s': 'other',
  'desktops>mobile holder': 'mobile',
  // computers component categories (explicit, though category default covers most)
  'cases>computer case': 'computers',
  'cooling>internal fans & cooling system': 'computers',
  'graphics-cards>used graphics card': 'computers',
  'graphics-cards>graphics card': 'computers',
  'graphics-cards>used workstation pc': 'computers',
  'ram>used tower pc': 'computers',
  'ram>used workstation pc': 'computers',
  'ram>ram': 'computers',
  'storage>used tower pc': 'computers',
  'processors>used workstation pc': 'computers',
  'desktops>used desktop pc': 'computers',
  'desktops>used all in one': 'computers',
  'desktops>used workstation pc': 'computers',
  'desktops>all in one': 'computers',
  'desktops>desktop pc': 'computers',
  'desktops>used lan card': 'computers',
  'desktops>chargers': 'computers',
  'desktops>fans': 'computers',
  'desktops>reader': 'computers',
  'monitors>used monitor': 'computers',
  'monitors>monitor': 'computers',
  'monitors>monitor splitter': 'computers',
  'monitors>cashier monitor': 'computers',
  'monitors>laptop charger': 'laptops',
  'monitors>console': 'other',
  'monitors>interactive whiteboard': 'other',
  'monitors>smart door lock': 'other',
  'monitors>smart home': 'other',
  'monitors>televisions': 'other',
  'monitors>body fat monitors': 'other',
  'monitors>freezer': 'other',
  'monitors>photo & video accessories': 'other',
  'monitors>mugs': 'other',
  'monitors>covers': 'review',
  'monitors>?': 'review',
}

// Accessories subcategories → department (the grab-bag category)
const ACCESSORY_SUBCATS: Record<string, Department> = {
  // mobile accessories
  'cases & covers': 'mobile',
  'covers': 'review',
  'power bank': 'mobile',
  'mobile holder': 'mobile',
  'phone screen protector': 'mobile',
  'phone car accessories': 'mobile',
  'phone gaming accessories': 'mobile',
  'chargers': 'mobile',
  'charger': 'mobile',
  'ghargers': 'mobile',
  'charger cables': 'mobile',
  'data cable': 'mobile',
  'aux cables': 'mobile',
  'memory card': 'mobile',
  'crossbody bag': 'other',
  // laptop accessories
  'laptop bag': 'laptops',
  'laptop charger': 'laptops',
  'laptop charger cable': 'laptops',
  'laptop battery': 'laptops',
  'laptop stand': 'laptops',
  // computer / networking
  'monitor cable': 'computers',
  'ethernet cable': 'computers',
  'rj45 ethernet': 'computers',
  'hub': 'computers',
  'lan card': 'computers',
  'network rack': 'computers',
  'range extender': 'computers',
  'patch cord': 'computers',
  'patch panel': 'computers',
  'rj tool & punch down tool': 'computers',
  'connecting solutions': 'computers',
  'connecting solutions network': 'computers',
  'usb cable': 'computers',
  'converters & connectors': 'computers',
  'mouse pad': 'computers',
  'gamepad': 'other',
  'racing wheel': 'other',
  'controller': 'other',
  'console': 'other',
  'webcam': 'computers',
  'usb sound card': 'computers',
  'power strip & plug': 'computers',
  'extension cable': 'computers',
  'power cable': 'computers',
  'used computer cables': 'computers',
  'cable management': 'computers',
  'tester & buzzer': 'computers',
  'tools & home improvement': 'computers',
  'keystone': 'computers',
  'faceplate': 'computers',
  'adsl splitter': 'computers',
  'poe splitter': 'computers',
  'extender': 'computers',
  'reader': 'computers',
  'presenter': 'computers',
  'lcd cleaner & spray': 'computers',
  'battery tester': 'computers',
  'cd & dvd': 'computers',
  // clearly non-department goods
  'photo & video accessories': 'other',
  'cameras': 'other',
  'camera accessories': 'other',
  'household batteries': 'other',
  'tv stand': 'other',
  'televisions': 'other',
  'projector': 'other',
  'projector holder ceiling mount': 'other',
  'smart board & projector screen': 'other',
  'streaming media players': 'other',
  'ip phone': 'other',
  'telephones': 'other',
  'intercom': 'other',
  'smart door lock': 'other',
  'smart home': 'other',
  'airtag': 'mobile',
  'money counter': 'other',
  'cash drawer': 'other',
  'card fingerprint': 'other',
  'attendance and leave device': 'other',
  'calculators': 'other',
  'chair': 'other',
  'iron table': 'other',
  'ladder': 'other',
  'drying rack': 'other',
  'mugs': 'other',
  'water bottles': 'other',
  'water dispensers': 'other',
  'water filters & cartirdges': 'other',
  'water heaters': 'other',
  'water proof box': 'other',
  'roll & sticker': 'other',
  'scooters': 'other',
  'robot spacewalker': 'other',
  'games': 'other',
  'luggage scale': 'other',
  'lighting': 'other',
  'fans': 'other',
  'air circulation fan': 'other',
  'air coolers': 'other',
  'air purifier': 'other',
  'exhaust fans': 'other',
  'rack fan': 'computers',
  'rack shelf': 'computers',
  'back box': 'computers',
  'electrical conduit': 'computers',
  'electrical insulation tape': 'computers',
  'power line': 'computers',
  'coaxial cables': 'computers',
  'coaxial connectors': 'computers',
  'lnb': 'computers',
  'telephone cable': 'computers',
  // beauty / personal care
  "men's": 'other',
  'air styler': 'other',
  'hair brushes': 'other',
  'hair dryers': 'other',
  'hair straightener': 'other',
  'epilator': 'other',
  'toothbrushes': 'other',
  'lint remover': 'other',
  'massage gun': 'other',
  // kitchen
  'air fryers': 'other',
  'blender': 'other',
  'kettles': 'other',
  'choppers': 'other',
  'cookers': 'other',
  'cotton candy maker': 'other',
  'hand blender': 'other',
  'hand mixer': 'other',
  'ice cream maker': 'other',
  'microwaves': 'other',
  'sandwich makers & electric grills': 'other',
  // genuinely ambiguous → review
  'accessories': 'review',
  '?': 'review',
  'charger cables?': 'review',
}

// Category-level defaults for categories that are wholly one department
// or wholly "other". Accessories/phones/monitors/desktops/storage have
// subcategory rules above; anything unlisted → 'other' (safe default:
// non-department goods stay reachable via extra categories).
const CATEGORY_DEFAULTS: Record<string, Department> = {
  laptops: 'laptops',
  desktops: 'computers',
  'graphics-cards': 'computers',
  processors: 'computers',
  motherboards: 'computers',
  ram: 'computers',
  'power-supplies': 'computers',
  cooling: 'computers',
  cases: 'computers',
  keyboards: 'computers',
  mice: 'computers',
  monitors: 'computers',
  storage: 'computers',
  printers: 'computers',
  'routers-networking': 'computers',
  'spare-parts': 'computers',
  software: 'other',
  phones: 'mobile',
  headsets: 'mobile',
  'home-appliances': 'other',
  speakers: 'other',
  'security-systems': 'other',
  accessories: 'other',
}

export function classifyDepartment(product: {
  name?: unknown
  category?: unknown
  subcategory?: unknown
}): Department {
  const name = nameOf(product)

  // 1. Name overrides (most specific signals first)
  // Tablets / 2-in-1 detachables are mobile devices, not laptops
  if (/\b(2in1|2-in-1|detachable|tablet|ipad)\b/.test(name) && !/\b(graphic|drawing|laptop)\b/.test(name)) return 'mobile'
  // Personal audio (earbuds / earphones / headphones / headsets) → mobile
  // accessories, unless clearly a PC/console/studio peripheral.
  if (/\b(earbuds?|earphones?|headphones?|headset|airpods?)\b/.test(name)) {
    return /\b(pc|computer|desktop|playstation|ps4|ps5|xbox|studio|streaming|podcast|microphone)\b/.test(name) ? 'computers' : 'mobile'
  }
  // Fashion bags that are not laptop bags
  if (/\b(hand ?bag|handbag|tote|clutch|wallet|purse|crossbody)\b/.test(name) && !/\blaptop\b/.test(name)) return 'other'
  if (/\bpower\s?bank\b/.test(name)) return 'mobile'
  if (/\b(phone|mobile|iphone|ipad|tablet|samsung galaxy|xiaomi|huawei|oppo|vivo|tecno|infinix|realme|oneplus|honor|nokia)\b.*\b(case|cover|holder|protector|glass|charger|cable|band|strap)\b/.test(name)) return 'mobile'
  if (/\b(phone screen protector|screen protector for|tempered glass)\b/.test(name)) return 'mobile'
  if (/\bsmart\s?watch|smartband|watch band|watch strap\b/.test(name)) return 'mobile'
  if (/\blaptop\b/.test(name) && /\b(battery|charger|bag|sleeve|stand|cooling|screen|keyboard|hinge|housing|fan|cover|skin|sticker|lock|speaker|socket|parts?)\b/.test(name)) return 'laptops'
  if (/\blaptops?\b/.test(name)) return 'laptops'
  if (/\b(tablet|ipad)\b/.test(name) && !/\b(graphic|drawing)\b/.test(name)) return 'mobile'
  if (/\b(desktop|tower|workstation|all[- ]in[- ]one|\baio\b|gaming pc|pc build|motherboard|graphics card|video card|\bgpu\b|processor|\bcpu\b|ram\b|ssd|hard disk|\bhdd\b|nvme|power supply|computer case|pc case|monitor|keyboard|mouse|microphone|webcam|headset|earbuds|earphones|headphones|cooling|thermal|ups\b|network|router|switch|access point|ethernet|patch|rack|printer|scanner|projector|console|controller|gamepad|memory card|flash drive|card reader|nas\b)\b/.test(name)) {
    // Names that clearly reference computers/components
    if (/\b(monitor|keyboard|mouse|microphone|headset|earbuds|earphones|headphones|webcam|printer|scanner|projector|network|router|switch|ethernet|patch cord|rack|power supply|ssd|hard disk|ram|motherboard|graphics card|processor|cpu|gpu|cooling|thermal|computer case|pc case|all[- ]in[- ]one|workstation|desktop|tower)\b/.test(name)) return 'computers'
  }

  // 2. (category > subcategory) explicit map
  const cat = norm(product.category)
  const sub = norm(product.subcategory)
  const key = `${cat}>${sub}`
  if (SUBCATEGORY_DEPTS[key]) return SUBCATEGORY_DEPTS[key]

  // accessories subcategory map
  if (cat === 'accessories' && ACCESSORY_SUBCATS[sub]) return ACCESSORY_SUBCATS[sub]

  // 3. Category default
  return CATEGORY_DEFAULTS[cat] ?? 'other'
}
