import { NextRequest, NextResponse } from 'next/server'
import fs from 'node:fs'
import path from 'node:path'

const catalogText = fs.readFileSync(path.join(process.cwd(), 'data', 'storage', 'products.json'), 'utf8').replace(/^﻿/, '')
const productData = JSON.parse(catalogText)
const products: any[] = productData.products || []

// ---------- normalization helpers ----------

function normalizeArabicDigits(value: string) {
  const western = '0123456789'
  const arabic = '٠١٢٣٤٥٦٧٨٩'
  return value.replace(/[٠-٩]/g, (digit) => western.charAt(arabic.indexOf(digit)))
}

const NUMBER_WORDS: Record<string, number> = {
  // keys are in NORMALIZED form (normalizeText maps ة→ه, أإآ→ا)
  واحد: 1, واحده: 1, اتنين: 2, اثنين: 2, تلاته: 3, ثلاثه: 3, اربعه: 4,
  خمسه: 5, سته: 6, سبعه: 7, تمانيه: 8, ثمانيه: 8, تسعه: 9, عشره: 10,
  عشرين: 20, تلاتين: 30, ثلاثين: 30, اربعين: 40, خمسين: 50, ستين: 60,
  سبعين: 70, تمانين: 80, ثمانين: 80, تسعين: 90,
  ميه: 100, مائه: 100, ميتين: 200, تلتميه: 300, تلاتميه: 300,
  اربعميه: 400, خمسميه: 500, سبعميه: 700, تمنميه: 800, تسعميه: 900,
}

function normalizeText(text: string) {
  return normalizeArabicDigits(text)
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[\u064B-\u0652]/g, '') // strip tashkeel
    .replace(/\s+/g, ' ')
    .trim()
}

// ---------- intent parsing ----------

interface ShoppingIntent {
  category?: string
  brand?: string
  budget?: number
  minPrice?: number
  refreshRate?: number
  screenSize?: number
  ramGB?: number
  storageGB?: number
  resolution?: string
  socket?: string
  gpuModel?: string
  ddrGen?: number
  storageType?: 'ssd' | 'hdd'
  gaming?: boolean
  cheapest?: boolean
  best?: boolean
  buildPC?: boolean
  terms: string[]
}

const CATEGORY_TERMS: Array<[string, string[]]> = [
  ['spare-parts', ['spare part', 'قطع غيار', 'internal keyboard', 'laptop keyboard', 'keyboard for laptop', 'laptop battery', 'laptop fan', 'laptop housing', 'hinges', 'hinge', 'touchpad', 'digitizer', 'palmrest', 'laptop flat', 'bezel', 'lcd cable', 'power board', 'dc jack', 'webcam for', 'fingerprint for', 'card reader for', 'optical drive', 'dvd rw', 'internal speaker', 'replacement part']],
  ['monitors', ['monitor', 'شاشه', 'شاشة', 'مونيتور', 'display', 'screen']],
  ['laptops', ['laptop', 'لاب توب', 'لابوتوب', 'notebook', 'لابتوب']],
  ['graphics-cards', ['كارت شاشه', 'كرت شاشه', 'gpu', 'graphic', 'جرافيك', 'رقية', 'رقيه', 'كارت جرافيك', 'vga', 'rtx', 'gtx', 'rx ']],
  ['processors', ['processor', 'cpu', 'معالج', 'بروسسور', 'بروسيسور', 'بروسيس']],
  ['motherboards', ['motherboard', 'ماذربورد', 'مذربورد', 'موذر', 'mainboard']],
  ['ram', ['ram', 'رام', 'ميموري', 'memory', 'ddr']],
  ['storage', ['ssd', 'hdd', 'storage', 'هارد', 'استوريج', 'hard disk', 'disk', 'nvme', 'm.2']],
  ['mice', ['mouse', 'ماوس']],
  ['keyboards', ['keyboard', 'كيبورد', 'لوحه مفاتيح', 'keypad']],
  ['headsets', ['headset', 'سماعه', 'سماعات', 'هيدست', 'هيدفون', 'earphone', 'earbuds', 'ايophones', 'ايرفونز']],
  ['routers-networking', ['router', 'راوتر', 'شبكه', 'network', 'سويتش', 'access point', 'اكسس بوينت', 'wifi', 'واي فاي', 'ethernet']],
  ['power-supplies', ['psu', 'power supply', 'باور', 'بور سبلاي', 'power bank', 'باور بانك']],
  ['cases', ['case', 'كيس', 'chassis', 'برج']],
  ['desktops', ['desktop', 'ديسكتوب', 'pc مكتبي', 'كمبيوتر مكتبي', 'all in one', 'aio']],
  ['printers', ['printer', 'طابعه', 'طابعة', 'اسكانر', 'scanner']],
  ['home-appliances', ['refrigerator', 'ثلاجه', 'ثلاجة', 'microwave', 'ميكروويف', 'washing machine', 'غساله', 'غسالة', 'air fryer', 'قلايه', 'قلاية', 'vacuum', 'مكنسه', 'مكنسة', 'coffee maker', 'ماكينه قهوه', 'blender', 'خلاط', 'kettle', 'غلايه', 'غلاية']],
  ['accessories', ['accessory', 'accessories', 'اكسسوار', 'اكسسوارات', 'accessory', 'hub', 'هاب', 'usb', 'كابل', 'cable', 'stand', 'ستاند', 'adapter', 'ادابتر', 'webcam', 'كاميرا ويب', 'dock', 'card reader', 'كارت ريدر']],
]

function detectCategory(text: string): string | undefined {
  for (const [slug, terms] of CATEGORY_TERMS) {
    if (terms.some((t) => text.includes(t))) return slug
  }
  return undefined
}

const BRANDS = ['hp', 'asus', 'msi', 'dell', 'lenovo', 'amd', 'intel', 'nvidia', 'samsung', 'lg', 'aoc', 'gigabyte', 'xfx', 'evga', 'razer', 'logitech', 'corsair', 'hyperx', 'kingston', 'crucial', 'western digital', 'wd', 'seagate', 'toshiba', 'canon', 'epson', 'brother', 'tp-link', 'netgear', 'zyxel', 'd-link', 'huawei', 'zte', 'apple', 'acer', 'lenovo', 'msi', 'gigabyte', 'asrock', 'palit', 'inno3d', 'zotac', 'colorful', 'maxsun', 'biostar', 'thermaltake', 'cooler master', 'deepcool', 'lian li', 'nzxt', 'fractal', 'be quiet', 'seasonic', 'antec', 'fantech', 'machenike', 'kioxia']

function detectBrand(text: string): string | undefined {
  // longest first so "western digital" beats "wd"
  const sorted = [...BRANDS].sort((a, b) => b.length - a.length)
  return sorted.find((b) => text.includes(b))
}

function parseBudget(text: string): number | undefined {
  let t = normalizeText(text)

  // number-word expressions: "خمسة آلاف", "عشرين ألف", "مية جنيه"
  const wordNum = t.match(new RegExp(`(${Object.keys(NUMBER_WORDS).join('|')})(?:\\s+و?\\s*(${Object.keys(NUMBER_WORDS).join('|')}))?\\s*(?:الف|ألف|الاف|تلاف|آلاف|الاف|جنيه|ج\\.م|egp)`))
  if (wordNum) {
    const w1 = NUMBER_WORDS[wordNum[1]] || 0
    // handle "خمسة وعشرين" => 25: first word ones, second tens
    if (wordNum[2] && [20, 30, 40, 50, 60, 70, 80, 90].includes(NUMBER_WORDS[wordNum[2]] || 0)) {
      const n = (NUMBER_WORDS[wordNum[2]] || 0) + (NUMBER_WORDS[wordNum[1]] || 0)
      const res = n * (/(?:الف|ألف|الاف|تلاف|آلاف|الاف)/.test(wordNum[0]) ? 1000 : 1)
      if (res >= 100) return res
    }
    if (w1) {
      const isThousand = /(?:الف|ألف|الاف|تلاف|آلاف|الاف)/.test(wordNum[0])
      const res = w1 * (isThousand ? 1000 : 1)
      if (res >= 100) return res
    }
  }

  // Egyptian shorthand: "ب 20" / "في حدود 20" / "حوالي 15" => thousands
  const shortK = t.match(/(?:^|\s)(?:ب|بـ|في حدود|حوال|حوالي|لحد|تحت|max)\s*(\d{1,2})\s*$/)
  if (shortK) {
    const n = parseInt(shortK[1], 10)
    if (n >= 3 && n <= 99) return n * 1000
  }

  // digit expressions: "5k", "5000 جنيه", "20 ألف", "5,000"
  const digitThousand = t.match(/(\d[\d,]*(?:\.\d+)?)\s*(?:k(?![a-z])|الف|ألف|الاف|تلاف|آلاف|ألاف)(?![A-Za-z0-9_\u0600-\u06FF])/)
  if (digitThousand) {
    const n = parseFloat(digitThousand[1].replace(/,/g, ''))
    if (Number.isFinite(n) && n > 0) return Math.round(n * 1000)
  }

  // bare digits: prefer values adjacent to currency words or budget cues,
  // so "i7 13600 ب 30000 جنيه" picks 30000 not the CPU model
  const cueLoose = /(في حدود|حوال|حوالي|تقريبا|بحد اقصي|حد اقصي|اقل من|تحت|لحد|لغاية|max|under|below|around|budget|ميزانيه|ميزانية|سعره|سعر)/
  const cueTight = /(?:^|\s)ب\s*$/
  const minCueBefore = /(من|ابداء من|ابتداء من|اكثر من|أكثر من|على الاقل|على الأقل|over|above|at least)\s*$/
  const curBefore = /(?:egp|e£|جنيه|ج\.م|ليره|ليرة)\s*$/
  const curAfter = /^\s*(?:egp\b|e£|le\b|جنيه|ج\.م|ليره|ليرة|k(?![a-z])|الف|ألف|الاف|تلاف|آلاف|ألاف)(?![A-Za-z0-9_\u0600-\u06FF])/
  const digitMatches = Array.from(t.matchAll(/(\d[\d,]{1,}(?:\.\d+)?)/g))
  const candidates: Array<{ n: number; score: number }> = []
  for (const m of digitMatches) {
    const n = parseInt(m[1].replace(/,/g, ''), 10)
    if (!Number.isFinite(n) || n < 100 || n > 5000000) continue
    const before = t.slice(Math.max(0, (m.index || 0) - 25), m.index || 0)
    const after = t.slice((m.index || 0) + m[1].length, (m.index || 0) + m[1].length + 15)
    let score = 0
    if (curAfter.test(after)) score += 3
    if (curBefore.test(before)) score += 3 // "EGP 25,000" / "جنيه 5000"
    if (cueLoose.test(before) || cueTight.test(before)) score += 2
    if (minCueBefore.test(before)) score -= 3 // "from X" / "at least X" is a floor, not a ceiling
    if (/(?:hz|هرتز|بوصه|انش|جيجا|gb|tb|ram|ssd|hdd)/.test(after)) score -= 2 // spec number, not money
    candidates.push({ n, score })
  }
  candidates.sort((a, b) => b.score - a.score)
  if (candidates.length && candidates[0].score > 0) return candidates[0].n

  return undefined
}

function parseMinPrice(text: string): number | undefined {
  const t = normalizeText(text)
  const m = t.match(/(?:من|ابداء من|ابتداء من|over|above|at least|على الاقل|على الأقل|اكثر من|أكثر من)\s*(\d[\d,]*(?:\.\d+)?)\s*(?:الف|ألف|الاف|k|جنيه|ج\.م)?/)
  if (m) {
    let n = parseFloat(m[1].replace(/,/g, ''))
    if (/(?:الف|ألف|الاف|k)/.test(m[0])) n *= 1000
    if (Number.isFinite(n) && n >= 100) return Math.round(n)
  }
  return undefined
}

function parseSpecs(text: string, intent: ShoppingIntent) {
  const t = normalizeText(text)

  // refresh rate: "144hz", "144 هرتز", "165hz"
  const hz = t.match(/(\d{2,3})(?!\d)\s*(?:hz|hertz|هرتز|معدل تحديث|refresh)/)
  if (hz) intent.refreshRate = parseInt(hz[1], 10)

  // screen size: "27 بوصة", "27-inch", "شاشة 24", '24"', "monitor 27"
  const inch = t.match(/(\d{1,2}(?:\.\d+)?)(?!\d)\s*(?:inch|بوصه|إنش|انش|")|(?:شاشه|شاشة|monitor|screen|display)\s*(\d{1,2}(?:\.\d+)?)(?!\d)/)
  if (inch) {
    const n = parseFloat(inch[1] || inch[2])
    if (n >= 10 && n <= 55) intent.screenSize = n
  }

  // resolution
  if (/\b4k\b|2160p|uhd/.test(t)) intent.resolution = '4k'
  else if (/\b2k\b|1440p|qhd|wqhd/.test(t)) intent.resolution = '1440p'
  else if (/1080p|fhd|full hd|1920/.test(t)) intent.resolution = '1080p'

  // RAM: "16 جيجا رام", "ram 16gb", "ddr4 16gb", "رام 32"
  const ram = t.match(/(?:ram\s*)?(\d{1,3})(?!\d)\s*(?:gb|جيجا|giga|g)\s*(?:رام|ram|ddr|ميموري|memory)?|(?:رام|ram|ddr\d?)\s*(\d{1,3})(?!\d)/)
  if (ram) {
    const n = parseInt(ram[1] || ram[2] || '0', 10)
    if ([4, 8, 12, 16, 24, 32, 48, 64, 96, 128].includes(n)) intent.ramGB = n
  }
  const ddr = t.match(/ddr\s?([345])|ddr([345])\b/)
  if (ddr) intent.ddrGen = parseInt(ddr[1] || ddr[2], 10)

  // storage: "512 ssd", "1tb", "ssd 1 تيرا" — جيجا/gb units require a storage
  // keyword nearby so "رام 16 جيجا" doesn't become a 16GB storage request
  const stor = t.match(/(\d{1,4})(?!\d)\s*(?:(tb|gb|تيرا|جيجا)\s*)?(?:ssd|hdd|storage|هارد|استوريج|disk|nvme)|(?:ssd|hdd|storage|هارد|استوريج|disk|nvme)\s*(\d{1,4})(?!\d)\s*(tb|gb|تيرا|جيجا)?/)
  if (stor) {
    const n = parseInt(stor[1] || stor[3] || '0', 10)
    const unit = (stor[2] || stor[4] || '').toLowerCase()
    const hasStorageWord = /ssd|hdd|storage|هارد|استوريج|disk|nvme/.test(t)
    const isTera = /tb|تيرا/.test(unit)
    if (n > 0 && (hasStorageWord || isTera)) intent.storageGB = isTera ? n * 1024 : n
  } else {
    // bare "1 تيرا" / "2tb" still means storage
    const tera = t.match(/(\d{1,4})(?!\d)\s*(?:tb|تيرا)(?![A-Za-z0-9_\u0600-\u06FF])/)
    if (tera) intent.storageGB = parseInt(tera[1], 10) * 1024
  }

  // storage media type: "ssd" vs "hdd"
  if (/\bssd\b|\bnvme\b|m\.?2/.test(t)) intent.storageType = 'ssd'
  else if (/\bhdd\b|hard\s*drive|هارد/.test(t)) intent.storageType = 'hdd'

  // socket
  const socket = t.match(/\b(am[45]|lga\s?\d{4}|s?am[45]|tr4|sTR5|sp[345])\b/i)
  if (socket) intent.socket = socket[1].toUpperCase().replace(/\s/g, '')
  // chipset implies socket: B450/B550/X570→AM4, B650/X670→AM5, H610/B760→LGA1700
  if (!intent.socket) {
    const chipset = t.match(/\b([bhxz]\d{3,4})\b/)
    if (chipset) {
      const c = chipset[1].toLowerCase()
      if (/^([bxz])450|^b550|^x570|^a320|^b350/.test(c)) intent.socket = 'AM4'
      else if (/^b650|^x670|^b840|^x870|^a620/.test(c)) intent.socket = 'AM5'
      else if (/^h610|^b760|^z790|^h670|^b660|^z690/.test(c)) intent.socket = 'LGA1700'
      else if (/^h510|^b560|^z590|^h460|^b460/.test(c)) intent.socket = 'LGA1200'
    }
  }

  // GPU model: "rtx 4060", "rx 6700", "gtx 1660", "9060xt"
  const gpu = t.match(/\b(?:rtx|gtx)\s?(\d{4})(?:\s?(ti|super|xt))?\b|\b(?:rx|radeon)\s?(\d{4})(?:\s?(xt|gre))?\b|\b(\d{4})\s?(xt|ti)\b/)
  if (gpu) {
    const model = (gpu[1] || gpu[3] || gpu[5] || '') + (gpu[2] || gpu[4] || gpu[6] || '')
    if (model) intent.gpuModel = model.toLowerCase()
  }

  intent.gaming = /gaming|جيمنج|العاب|ألعاب|لعيب|game/.test(t)
  intent.cheapest = /ارخص|أرخص|اخف سعر|اقل سعر|cheap|budget|اقتصادي/.test(t)
  intent.best = /احسن|أحسن|افضل|أفضل|best|top|ممتاز|قوي/.test(t)
  intent.buildPC = /تجميعه|تجميع|build\s*(a\s*)?pc|pc\s*build|assemble|كمبيوتر كامل|جهاز كامل|full\s*pc|gaming pc|pc gaming/.test(t)
}

interface ParseResult {
  intent: ShoppingIntent
  cleared: string[]
}

function parseIntent(text: string, context?: any): ParseResult {
  const t = normalizeText(text)
  const intent: ShoppingIntent = { terms: [] }
  const cleared: string[] = []

  intent.category = detectCategory(t)
  intent.brand = detectBrand(t)
  intent.budget = parseBudget(t)
  const minP = parseMinPrice(t)
  if (minP !== undefined && minP !== intent.budget) intent.minPrice = minP
  parseSpecs(t, intent)

  // field-level clearing: "شيل الميزانية", "clear brand", "بدون حد ادنى"
  const clearing = /(شيل|اشيل|امسح|الغي|الغاء|بدون|remove|clear|delete|no more|مش عايز|مش محتاج)/
  if (clearing.test(t)) {
    if (/(ميزانيه|ميزانية|budget|سعر|price|حدود|اقل من|أقل من|تحت)/.test(t)) { intent.budget = undefined; intent.minPrice = undefined; cleared.push('budget') }
    if (/(فئه|قسم|category|تصنيف)/.test(t)) { intent.category = undefined; cleared.push('category') }
    if (/(ماركه|براند|brand|الشركه|الشركة)/.test(t)) { intent.brand = undefined; cleared.push('brand') }
    if (/(هرتز|hz|تحديث|refresh|سرعه)/.test(t)) { intent.refreshRate = undefined; cleared.push('refreshRate') }
    if (/(رام|ram|ميموري|memory|ddr)/.test(t)) { intent.ramGB = undefined; intent.ddrGen = undefined; cleared.push('ramGB') }
    if (/(مقاس|حجم|بوصه|انش|screen size|شاشه)/.test(t)) { intent.screenSize = undefined; cleared.push('screenSize') }
    if (/(سعه|تخزين|storage|ssd|hdd|هارد)/.test(t)) { intent.storageGB = undefined; cleared.push('storageGB') }
    if (/(دقه|resolution| FULL HD|4k)/.test(t)) { intent.resolution = undefined; cleared.push('resolution') }
    if (/(gpu|جرافيك|رقية|رقيه|كارت شاشه)/.test(t)) { intent.gpuModel = undefined; cleared.push('gpuModel') }
    if (/(سوكيت|socket|am4|am5|lga)/.test(t)) { intent.socket = undefined; cleared.push('socket') }
    if (cleared.length === 0 && /(شرط|قيود|فلتر|filters|constraints|كل ده|كله)/.test(t)) {
      cleared.push('all')
    }
  }

  // leftover meaningful terms (len>2) for text scoring
  const stop = new Set(['عاوز', 'عايز', 'عاوزة', 'عاوزه', 'محتاج', 'محتاجة', 'محتاجه', 'رشحلي', 'رشح', 'هاتلي', 'هات', 'جيبلي', 'جيب', 'عايزه', 'ممكن', 'لو', 'سمحت', 'بسم', 'من', 'في', 'عندكم', 'عندك', 'جديد', 'مستعمل', 'ب', 'ل', 'و', 'او', 'فيه', 'في', 'حدود', 'اقل', 'تحت', 'حوالي', 'حوال', 'تقريبا', 'بحد', 'اقصي', 'جنيه', 'جنيهات', 'egp', 'k', 'الف', 'ألف', 'الاف', 'تلاف', 'آلاف', 'ج', 'م', 'هرتز', 'hz', 'بوصه', 'انش', 'شاشه', 'رام', 'ssd', 'hdd', 'cpu', 'gpu', 'url', 'the', 'a', 'an', 'for', 'with', 'and', 'or', 'حاجه', 'حاجة', 'شيء', 'شي', 'product', 'products', 'item', 'items', 'get', 'want', 'need', 'show', 'find', 'something', 'anything', 'لو سمحت', 'under', 'below', 'over', 'above', 'than', 'least', 'most', 'around', 'between', 'from', 'with', 'without', 'budget', 'build', 'price', 'cost', 'new', 'used'])
  intent.terms = t.split(/[^A-Za-z0-9\u0600-\u06FF]+/).filter((w) => w.length > 2 && !stop.has(w) && !/^\d+$/.test(w))
  // expand common Arabic product words to English equivalents (catalog names are English)
  const TERM_EN: Record<string, string[]> = {
    'كابل': ['cable'], 'كابلات': ['cable'], 'شاحن': ['charger'], 'شواحن': ['charger'],
    'سماعه': ['headset', 'earphone', 'earbuds'], 'سماعات': ['headset', 'earphone'],
    'طابعه': ['printer'], 'ماسح': ['scanner'], 'هارد': ['hdd', 'storage'],
    'استوريج': ['storage', 'ssd'], 'ميموري': ['ram', 'memory'], 'فلاش': ['flash', 'usb'],
    'كاميرا': ['camera', 'webcam'], 'مايك': ['microphone'], 'مايكروفون': ['microphone'],
    'سويتش': ['switch'], 'اكسسور': ['accessory'], 'حامل': ['stand', 'holder'],
    'شاشه': ['monitor', 'screen'], 'لابتوب': ['laptop'], 'لاب': ['laptop'],
    'فاره': ['mouse'], 'كيبورد': ['keyboard'], 'لوحه': ['keyboard'],
  }
  const expanded = new Set(intent.terms)
  for (const term of intent.terms) {
    for (const en of TERM_EN[term] || []) expanded.add(en)
  }
  intent.terms = Array.from(expanded)

  // merge with conversation context: explicit new values win, context fills gaps,
  // unless the user explicitly cleared that field in this message
  const clearedSet = new Set(cleared)
  const keep = (field: string) => !clearedSet.has(field) && field !== 'all'
  if (context && !clearedSet.has('all')) {
    if (keep('category')) intent.category = intent.category || context.category
    if (keep('brand')) intent.brand = intent.brand || context.brand
    if (keep('budget')) {
      intent.budget = intent.budget ?? (context.budget ? Number(context.budget) : undefined)
      intent.minPrice = intent.minPrice ?? context.minPrice
    }
    const cs = context.specs || {}
    if (keep('refreshRate')) intent.refreshRate = intent.refreshRate ?? cs.refreshRate
    if (keep('screenSize')) intent.screenSize = intent.screenSize ?? cs.screenSize
    if (keep('ramGB')) intent.ramGB = intent.ramGB ?? cs.ramGB
    if (keep('storageGB')) intent.storageGB = intent.storageGB ?? cs.storageGB
    if (keep('resolution')) intent.resolution = intent.resolution ?? cs.resolution
    if (keep('socket')) intent.socket = intent.socket ?? cs.socket
    if (keep('gpuModel')) intent.gpuModel = intent.gpuModel ?? cs.gpuModel
    if (keep('ramGB')) intent.ddrGen = intent.ddrGen ?? cs.ddrGen
    if (keep('storageGB')) intent.storageType = intent.storageType ?? cs.storageType
    intent.gaming = intent.gaming || cs.gaming
    intent.cheapest = intent.cheapest || cs.cheapest
    intent.best = intent.best || cs.best
  } else if (clearedSet.has('all')) {
    // user asked to clear everything — drop all constraints
    intent.category = undefined
    intent.brand = undefined
    intent.budget = undefined
    intent.minPrice = undefined
    intent.refreshRate = undefined
    intent.screenSize = undefined
    intent.ramGB = undefined
    intent.storageGB = undefined
    intent.resolution = undefined
    intent.socket = undefined
    intent.gpuModel = undefined
    intent.ddrGen = undefined
    intent.gaming = false
    intent.cheapest = false
    intent.best = false
    intent.terms = []
  }

  return { intent, cleared }
}

// ---------- product matching ----------

function normalizeImage(url: string) {
  if (!url) return ''
  return url.replace(/^(https?:\/\/[^/]+)\/\/[^/]+\//, '$1/')
}

function productHaystack(p: any): string {
  return [
    p.name, p.brand, p.category, p.subcategory, p.description,
    JSON.stringify(p.specifications || {}),
    ...(p.features || []),
  ].join(' ').toLowerCase()
}

function hasHz(p: any, hz: number): boolean {
  const hay = productHaystack(p)
  const direct = new RegExp(`${hz}\\s*(?:hz|hertz|هرتز|rate|معدل)`).test(hay) || hay.includes(`${hz}hz`)
  if (direct) return true
  // specifications object numeric check
  const spec = p.specifications || {}
  for (const [k, v] of Object.entries(spec)) {
    if (/refresh|hz|rate|تحديث/i.test(k) && String(v).includes(String(hz))) return true
  }
  return false
}

function hasSize(p: any, size: number): boolean {
  const hay = productHaystack(p)
  const esc = size.toString().replace('.', '\\.')
  return new RegExp(`${esc}\\s*(?:inch|بوصه|إنش|انش|")`).test(hay) ||
    new RegExp(`(?:inch|بوصه|إنش|انش|")\\s*${esc}`).test(hay) ||
    hay.includes(`${size}"`) ||
    hay.includes(`${size} inch`) || hay.includes(`${size} بوصه`)
}

function hasRam(p: any, gb: number): boolean {
  const hay = productHaystack(p)
  const spec = p.specifications || {}
  for (const [k, v] of Object.entries(spec)) {
    if (/ram|ميموري|memory/i.test(k)) {
      const n = parseInt(String(v).replace(/[^\d]/g, ''), 10)
      if (n === gb) return true
    }
  }
  return new RegExp(`(?:ram|رام|ddr|ميموري|memory)[^\\d]{0,12}${gb}\\s*(?:gb|جيجا|g)`).test(hay) ||
    new RegExp(`${gb}\\s*(?:gb|جيجا|g)[^\\d]{0,12}(?:ram|رام|ddr|ميموري|memory)`).test(hay)
}

function storageCapacities(hay: string): number[] {
  const out: number[] = []
  const re = /(\d{2,5})\s*(tb|gb|تيرا|جيجا|g)(?![a-z])/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(hay))) {
    const n = parseFloat(m[1])
    const unit = m[2].toLowerCase()
    out.push(/tb|تيرا/.test(unit) ? n * 1024 : n)
  }
  return out
}

function hasStorage(p: any, gb: number): boolean {
  const hay = productHaystack(p)
  const spec = p.specifications || {}
  for (const [k, v] of Object.entries(spec)) {
    if (/storage|ssd|hdd|capacity|سعه|تخزين/i.test(k)) {
      const raw = String(v).toLowerCase()
      const n = parseFloat(raw.replace(/[^\d.]/g, ''))
      const unit = /tb|تيرا/.test(raw) ? n * 1024 : n
      if (Number.isFinite(unit) && Math.abs(unit - gb) <= Math.max(gb * 0.12, 64)) return true
    }
  }
  // capacity-class tolerance: a "512GB" request matches 500GB models, "1TB" matches 1024
  const tolerance = Math.max(gb * 0.12, 64)
  return storageCapacities(hay).some((c) => Math.abs(c - gb) <= tolerance)
}

function matchesStorageType(p: any, type?: 'ssd' | 'hdd'): boolean {
  if (!type) return true
  const hay = productHaystack(p)
  if (type === 'ssd') return /\bssd\b|\bnvme\b|m\.?2|solid state/i.test(hay)
  return /\bhdd\b|hard drive|internal hard|هارد/i.test(hay)
}

function hasResolution(p: any, res: string): boolean {
  const hay = productHaystack(p)
  const map: Record<string, RegExp> = {
    '4k': /\b4k\b|2160p|3840|uhd/i,
    '1440p': /\b2k\b|1440p|2560|qhd|wqhd/i,
    '1080p': /1080p|1920|fhd|full hd/i,
  }
  return map[res]?.test(hay) || false
}

function hasSocket(p: any, socket: string): boolean {
  const hay = productHaystack(p)
  const s = socket.toLowerCase().replace(/\s/g, '')
  // match "AM4", "AM 4", "am4", "LGA1700"
  const flexible = s.replace(/(am|lga)(\d)/, '$1\\s?$2')
  return new RegExp(flexible, 'i').test(hay)
}

function hasGpuModel(p: any, model: string): boolean {
  const hay = productHaystack(p).replace(/\s+/g, '')
  const compact = model.replace(/\s+/g, '')
  // model like "4060ti" should match "rtx4060ti", "4060 ti"
  return hay.includes(compact) || hay.includes(compact.replace(/(ti|xt|super)$/, ''))
}

function hasDdr(p: any, gen: number): boolean {
  const hay = productHaystack(p)
  return new RegExp(`ddr\\s?${gen}\\b|ddr${gen}\\b|ddr-${gen}|ddr ${gen}`).test(hay) ||
    new RegExp(`${gen}\\s*(?:gb|جيجا)[^\\d]{0,15}ddr\\s?${gen}`).test(hay)
}

function specScore(p: any, intent: ShoppingIntent): { score: number; matched: string[] } {
  let score = 0
  const matched: string[] = []
  const hay = productHaystack(p)

  if (intent.refreshRate && hasHz(p, intent.refreshRate)) { score += 45; matched.push(`${intent.refreshRate}Hz`) }
  if (intent.screenSize && hasSize(p, intent.screenSize)) { score += 35; matched.push(`${intent.screenSize}"`) }
  if (intent.ramGB && hasRam(p, intent.ramGB)) { score += 40; matched.push(`${intent.ramGB}GB RAM`) }
  if (intent.storageGB && hasStorage(p, intent.storageGB)) { score += 30; matched.push(`${intent.storageGB >= 1024 ? intent.storageGB / 1024 + 'TB' : intent.storageGB + 'GB'} storage`) }
  if (intent.resolution && hasResolution(p, intent.resolution)) { score += 30; matched.push(intent.resolution) }
  if (intent.socket && hasSocket(p, intent.socket)) { score += 50; matched.push(intent.socket) }
  if (intent.gpuModel && hasGpuModel(p, intent.gpuModel)) { score += 55; matched.push(intent.gpuModel.toUpperCase()) }
  if (intent.ddrGen && hasDdr(p, intent.ddrGen)) { score += 20; matched.push(`DDR${intent.ddrGen}`) }

  // generic term matching: name hits count far more than description mentions
  const nameHay = [p.name, p.brand, p.category, p.subcategory].join(' ').toLowerCase()
  for (const term of intent.terms) {
    if (nameHay.includes(term)) score += 14
    else if (hay.includes(term)) score += 5
  }

  // gaming intent: prefer products whose data indicates gaming/high refresh
  if (intent.gaming) {
    if (/gaming|جيمنج|game|esports/i.test(hay)) { score += 15; matched.push('gaming') }
    const hzMatch = hay.match(/(\d{2,3})\s*(?:hz|هرتز)/)
    if (hzMatch && parseInt(hzMatch[1]) >= 144) { score += 15; matched.push('high refresh') }
  }

  // catalog quality signal: featured/bestseller/rating/reviews break ties toward real products
  score += (Number(p.isFeatured) ? 15 : 0)
    + (Number(p.isBestSeller) ? 10 : 0)
    + (Number(p.rating) || 0) * 1.5
    + Math.min(10, Math.log10((Number(p.reviews) || 0) + 1) * 2)

  return { score, matched }
}

function passesHardFilters(p: any, intent: ShoppingIntent): boolean {
  if (Number(p.stock) <= 0) return false
  if (intent.budget && Number(p.price) > intent.budget) return false
  if (intent.minPrice && Number(p.price) < intent.minPrice) return false
  if (intent.category) {
    const cat = String(p.category || '').toLowerCase()
    const sub = String(p.subcategory || '').toLowerCase()
    if (cat !== intent.category && !sub.includes(intent.category)) {
      // allow accessories catch-all only when category explicitly requested? no—strict
      return false
    }
  }
  if (intent.brand && !String(p.brand || '').toLowerCase().includes(intent.brand.toLowerCase()) && !String(p.brand || '').toLowerCase().split(/\s+/).includes(intent.brand.toLowerCase())) {
    // brand like "MSI" inside "MSI MAG" ok via includes; "hp" inside other words risk — use word-ish check
    const b = String(p.brand || '').toLowerCase()
    const target = intent.brand.toLowerCase()
    if (!(b === target || b.includes(target) || b.split(/[\s\-]+/).includes(target))) return false
  }
  // vague browse (no category, no terms): skip the giant accessories bucket so
  // budget-only queries surface real products instead of cables and connectors
  if (!intent.category && intent.terms.length === 0 && String(p.category || '') === 'accessories') return false
  return true
}

function buildReason(p: any, matched: string[], lang: 'ar' | 'en', overBudget: boolean): string {
  const parts: string[] = []
  if (matched.length) {
    parts.push(lang === 'ar'
      ? `متطابق مع: ${matched.slice(0, 4).join('، ')}`
      : `Matches: ${matched.slice(0, 4).join(', ')}`)
  }
  if (overBudget) {
    parts.push(lang === 'ar' ? 'فوق الميزانية المطلوبة — بديل أقرب' : 'Slightly above your budget — nearest alternative')
  } else if (Number(p.stock) > 0) {
    parts.push(lang === 'ar' ? 'متاح حالياً في المخزون' : 'Currently in stock')
  }
  return parts.join('. ') || (lang === 'ar' ? 'منتج متاح من الكتالوج' : 'Available catalog product')
}

// ---------- actions ----------

function toProductCard(p: any, reason: string, overBudget = false) {
  return {
    id: p.id,
    name: p.name,
    brand: p.brand,
    sku: p.sku,
    price: Number(p.price),
    stock: Number(p.stock) || 0,
    category: p.category,
    subcategory: p.subcategory || '',
    specifications: p.specifications || {},
    description: (p.description || '').slice(0, 300),
    image: normalizeImage(p.images?.[0] || ''),
    slug: p.slug || p.id,
    url: `/store/product/${p.id}`,
    reason,
    overBudget,
  }
}

// Rate limiting: guests are limited per IP. NOTE: this is a process-local
// limiter — on serverless each instance has its own map, so it is a
// best-effort abuse brake, not a hard guarantee. A shared store (e.g.
// Upstash Redis) would be needed for strict distributed limits.
const RATE_LIMIT = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT_MAX = 30
const RATE_LIMIT_WINDOW_MS = 60 * 1000
const MAX_BODY_BYTES = 16 * 1024
const ALLOWED_ACTIONS = new Set([
  'search_products',
  'get_available_categories',
  'get_category_filters',
  'get_product_details',
  'check_product_availability',
  'compare_products',
  'get_related_products',
])

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const entry = RATE_LIMIT.get(ip)
  if (!entry || now > entry.resetAt) {
    RATE_LIMIT.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return false
  }
  if (entry.count >= RATE_LIMIT_MAX) return true
  entry.count++
  return false
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    if (isRateLimited(ip)) {
      return NextResponse.json({ success: false, error: 'rate_limited' }, { status: 429 })
    }

    const contentLength = Number(request.headers.get('content-length') || 0)
    if (contentLength > MAX_BODY_BYTES) {
      return NextResponse.json({ success: false, error: 'payload_too_large' }, { status: 413 })
    }

    const rawBody = await request.text()
    if (rawBody.length > MAX_BODY_BYTES) {
      return NextResponse.json({ success: false, error: 'payload_too_large' }, { status: 413 })
    }
    const body = rawBody ? JSON.parse(rawBody.replace(/^﻿/, '').trim()) : {}
    const action = String(body.action || 'search_products')
    if (!ALLOWED_ACTIONS.has(action)) {
      return NextResponse.json({ success: false, error: 'unknown_action' }, { status: 400 })
    }
    const lang: 'ar' | 'en' = /[\u0600-\u06FF]/.test(String(body.text || '')) ? 'ar' : 'en'

    if (action === 'get_available_categories') {
      const counts = new Map<string, number>()
      for (const p of products) {
        const c = String(p.category || '').trim()
        if (c && Number(p.stock) > 0) counts.set(c, (counts.get(c) || 0) + 1)
      }
      const categories = Array.from(counts.entries())
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count)
      return NextResponse.json({ success: true, categories })
    }

    if (action === 'get_category_filters') {
      const category = String(body.category || '')
      const pool = category
        ? products.filter((p) => String(p.category) === category)
        : products
      const brands = new Map<string, number>()
      for (const p of pool) {
        const b = String(p.brand || '').trim()
        if (b && Number(p.stock) > 0) brands.set(b, (brands.get(b) || 0) + 1)
      }
      const topBrands = Array.from(brands.entries())
        .map(([brand, count]) => ({ brand, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 20)
      return NextResponse.json({ success: true, category, brands: topBrands, total: pool.length })
    }

    if (action === 'get_product_details') {
      const id = String(body.id || '')
      const product = products.find((item) => item.id === id || item.slug === id)
      if (!product) return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 })
      return NextResponse.json({
        success: true,
        product: {
          ...product,
          stock: Number(product.stock) || 0,
          images: (product.images || []).map(normalizeImage),
        },
      })
    }

    if (action === 'check_product_availability') {
      const ids = Array.isArray(body.ids) ? body.ids.map(String) : body.id ? [String(body.id)] : []
      return NextResponse.json({
        success: true,
        availability: ids.map((id: string) => {
          const product = products.find((item) => item.id === id)
          return product
            ? { id, name: product.name, available: Number(product.stock) > 0, stock: Number(product.stock) || 0, price: Number(product.price) }
            : { id, available: false, stock: 0, price: null }
        }),
      })
    }

    if (action === 'compare_products') {
      const ids = Array.isArray(body.ids) ? body.ids.map(String).slice(0, 4) : []
      const selected = ids.map((id: string) => products.find((item) => item.id === id || item.slug === id)).filter(Boolean)
      if (selected.length < 2) return NextResponse.json({ success: false, error: 'Select at least two products' }, { status: 400 })
      return NextResponse.json({
        success: true,
        products: selected.map((product: any) => ({
          id: product.id,
          name: product.name,
          brand: product.brand,
          sku: product.sku,
          price: Number(product.price),
          stock: Number(product.stock) || 0,
          category: product.category,
          subcategory: product.subcategory,
          specifications: product.specifications || {},
          description: (product.description || '').slice(0, 500),
          url: `/store/product/${product.id}`,
          image: normalizeImage(product.images?.[0] || ''),
        })),
      })
    }

    if (action === 'get_related_products') {
      const id = String(body.id || '')
      const product = products.find((item) => item.id === id || item.slug === id)
      if (!product) return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 })
      const price = Number(product.price) || 0
      const scored = products
        .filter((item) => item.id !== product.id && Number(item.stock) > 0)
        .map((item) => {
          let score = 0
          if (item.category === product.category) score += 100
          if (item.subcategory && item.subcategory === product.subcategory) score += 30
          if (item.brand && item.brand === product.brand) score += 40
          if (price > 0) {
            const ratio = Math.abs(Number(item.price) - price) / price
            if (ratio < 0.25) score += 25
            else if (ratio < 0.6) score += 12
          }
          return { item, score }
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score || Number(a.item.price) - Number(b.item.price))
        .slice(0, 8)
      return NextResponse.json({
        success: true,
        products: scored.map(({ item }) => toProductCard(item, '', false)),
      })
    }

    // ---- default: search_products ----
    const text = String(body.text || body.query || '')
    const { intent: parsedIntent, cleared } = parseIntent(text, body.context)

    // explicit "show all / reset everything" handling
    const wantsAll = !cleared.includes('all') && /(show all|all products|كل المنتجات|بدون فلتر|وريني كل|كل حاجه|reset)/.test(normalizeText(text))
    const searchIntent: ShoppingIntent = wantsAll
      ? { ...parsedIntent, category: undefined, brand: undefined, budget: undefined, minPrice: undefined, refreshRate: undefined, screenSize: undefined, ramGB: undefined, storageGB: undefined, resolution: undefined, socket: undefined, gpuModel: undefined, ddrGen: undefined, gaming: false, cheapest: false, best: false, terms: [] }
      : parsedIntent
    if (wantsAll) cleared.push('all')

    // PC build requests: no single catalog product answers "build me a PC" —
    // hand off to the PC builder flow instead of returning random parts
    if (searchIntent.buildPC && !searchIntent.category) {
      return NextResponse.json({
        success: true,
        interpreted: {
          category: undefined,
          brand: searchIntent.brand,
          budget: searchIntent.budget,
          minPrice: searchIntent.minPrice,
          specs: {},
          buildPC: true,
          terms: searchIntent.terms,
        },
        count: 0,
        totalMatching: 0,
        products: [],
        alternatives: [],
        builderIntent: true,
      })
    }

    // candidate pool: hard structural filters only (stock, budget, minPrice, category, brand)
    const inBudget = products.filter((p) => passesHardFilters(p, searchIntent))

    // spec-aware scoring; products failing an explicitly requested spec are demoted hard
    const ranked = inBudget.map((p) => {
      const { score, matched } = specScore(p, searchIntent)
      // hard spec gates: if user asked for a spec and product clearly lacks it, exclude
      let hardFail = false
      if (searchIntent.refreshRate && !hasHz(p, searchIntent.refreshRate)) hardFail = true
      if (searchIntent.screenSize && !hasSize(p, searchIntent.screenSize)) hardFail = true
      if (searchIntent.ramGB && !hasRam(p, searchIntent.ramGB)) hardFail = true
      if (searchIntent.gpuModel && !hasGpuModel(p, searchIntent.gpuModel)) hardFail = true
      if (searchIntent.socket && !hasSocket(p, searchIntent.socket)) hardFail = true
      if (searchIntent.resolution && !hasResolution(p, searchIntent.resolution)) hardFail = true
      if (searchIntent.storageGB && !hasStorage(p, searchIntent.storageGB)) hardFail = true
      if (searchIntent.storageType && !matchesStorageType(p, searchIntent.storageType)) hardFail = true
      if (searchIntent.ddrGen && !hasDdr(p, searchIntent.ddrGen)) hardFail = true
      return { p, score: hardFail ? -1 : score, matched, hardFail }
    }).filter((x) => !x.hardFail || x.score > 0)

    // sort
    if (searchIntent.cheapest) ranked.sort((a, b) => Number(a.p.price) - Number(b.p.price))
    else if (searchIntent.best) ranked.sort((a, b) => b.score - a.score || Number(b.p.price) - Number(a.p.price))
    else ranked.sort((a, b) => b.score - a.score || Number(a.p.price) - Number(b.p.price))

    const top = ranked.slice(0, 5).map(({ p, matched }) => toProductCard(p, buildReason(p, matched, lang, false)))

    // alternatives slightly above budget when nothing fits
    let alternatives: any[] = []
    if (top.length === 0 && searchIntent.budget) {
      const relaxed = products.filter((p) => {
        if (Number(p.stock) <= 0) return false
        if (Number(p.price) > searchIntent.budget! * 2) return false
        const intentNoBudget = { ...searchIntent, budget: undefined, minPrice: undefined }
        return passesHardFilters(p, intentNoBudget)
      })
      alternatives = relaxed
        .map((p) => ({ p, ...specScore(p, { ...searchIntent, budget: undefined }) }))
        .sort((a, b) => a.p.price - b.p.price)
        .slice(0, 3)
        .map(({ p, matched }) => toProductCard(p, buildReason(p, matched, lang, true), true))
    }

    // total match count for honest reporting
    const totalMatching = ranked.length

    const interpreted: any = {
      category: searchIntent.category,
      brand: searchIntent.brand,
      budget: searchIntent.budget,
      minPrice: searchIntent.minPrice,
      specs: {
        refreshRate: searchIntent.refreshRate,
        screenSize: searchIntent.screenSize,
        ramGB: searchIntent.ramGB,
        storageGB: searchIntent.storageGB,
        resolution: searchIntent.resolution,
        socket: searchIntent.socket,
        gpuModel: searchIntent.gpuModel,
        ddrGen: searchIntent.ddrGen,
        storageType: searchIntent.storageType,
      },
      gaming: searchIntent.gaming,
      cheapest: searchIntent.cheapest,
      best: searchIntent.best,
      terms: searchIntent.terms,
    }
    if (cleared.length) interpreted.cleared = cleared

    return NextResponse.json({
      success: true,
      interpreted,
      count: top.length,
      totalMatching,
      products: top,
      alternatives,
    })
  } catch (error) {
    console.error('Shopping tools API error:', error)
    return NextResponse.json({ success: false, error: 'Shopping search failed' }, { status: 500 })
  }
}
