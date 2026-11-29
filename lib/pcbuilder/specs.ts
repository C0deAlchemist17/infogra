// Extracts structured PC-component compatibility specs from genuine product
// records. Everything here is parsed from the product's own name/description/
// specifications — nothing is invented. Missing values stay null (UNVERIFIED).

export interface PcSpecs {
  socket?: string          // e.g. 'LGA1700', 'AM5', 'AM4'
  socketRaw?: string
  cpuFamily?: string       // intel | amd | unknown
  ramType?: 'DDR4' | 'DDR5'
  ramFormFactor?: 'DIMM' | 'SODIMM'
  ramCapacityGB?: number
  ramSpeedMTs?: number
  ramModules?: number
  moboFormFactor?: 'ATX' | 'mATX' | 'ITX'
  ramSlots?: number
  maxRamGB?: number
  m2Slots?: number
  sataPorts?: number
  psuWatts?: number
  psuFormFactor?: string
  psuConnectors?: string[]
  bundledPsuWatts?: number  // case+PSU bundle products
  gpuLengthMM?: number
  gpuPowerWatts?: number    // board power if documented in name
  gpuPowerConnectors?: string[]
  caseFormFactors?: string[]
  caseGpuMaxLengthMM?: number
  caseCpuCoolerHeightMM?: number
  fanSizeMM?: number
  radiatorSizeMM?: number
  coolerSockets?: string[]
  coolerType?: 'air' | 'aio'
  storageType?: 'NVMe' | 'SATA' | 'SAS' | 'HDD' | 'SSD'
  storageInterface?: string
  cpuTdpW?: number
  cpuModel?: string
  chipset?: string
}

export type ComponentSlot =
  | 'cpu' | 'motherboard' | 'ram' | 'gpu' | 'storage'
  | 'psu' | 'case' | 'cooler' | 'fans'

export const SLOT_CATEGORIES: Record<ComponentSlot, string[]> = {
  cpu: ['processors'],
  motherboard: ['motherboards'],
  ram: ['ram'],
  gpu: ['graphics-cards'],
  storage: ['storage'],
  psu: ['power-supplies'],
  case: ['cases'],
  cooler: ['cooling'],
  fans: ['cooling'],
}

const norm = (s: string) => (s || '').toLowerCase()

function textOf(p: any): string {
  return [p?.name, p?.description, JSON.stringify(p?.specifications || {})]
    .filter(Boolean).join(' ')
}

export function extractPcSpecs(product: any, slot?: ComponentSlot): PcSpecs {
  const s: PcSpecs = {}
  const text = norm(textOf(product))
  const name = norm(product?.name || '')

  // ---- CPU socket ----
  let m = text.match(/lga[\s-]?(\d{4,5})/)
  if (m) { s.socket = `LGA${m[1]}`; s.cpuFamily = 'intel' }
  m = text.match(/\b(am[45]|am\d)\b/)
  if (m && !s.socket) {
    s.socket = m[1].toUpperCase().replace('AM', 'AM')
    s.cpuFamily = 'amd'
  }
  if (!s.socket) {
    m = text.match(/\b(tr[45]\d?|str\d|lga1151|lga1150|lga1155|lga1200|lga1700|lga1851)\b/i)
    if (m) s.socket = m[1].toUpperCase().replace(/[\s-]/g, '')
  }
  const cpuModel = (product?.name || '').match(/(i[3579][\s-]?\d{4,5}[a-z]*|ryzen\s?\d\s?\d{4}[a-z]*|fx-?\d{4}|pentium|celeron|core\s?2\s?duo)/i)
  if (cpuModel) s.cpuModel = cpuModel[0]

  // ---- RAM ----
  m = text.match(/ddr[345]l?\b/i)
  if (m) s.ramType = m[0].toUpperCase().replace('L', '') as any
  if (/for laptop|sodimm|so-dimm|laptop memory/.test(text)) s.ramFormFactor = 'SODIMM'
  else if (/dimm\b/.test(text) && !/sodimm/.test(text)) s.ramFormFactor = 'DIMM'
  else if (slot === 'ram' && s.ramType) s.ramFormFactor = /laptop/.test(text) ? 'SODIMM' : 'DIMM'
  m = text.match(/(\d{1,3})\s?(gb|gig)\b/i)
  if (m) s.ramCapacityGB = parseInt(m[1])
  m = text.match(/(\d{4,5})\s?(mt\/s|mhz|mt)?\b/i)
  if (m) {
    const v = parseInt(m[1])
    if (v >= 1600 && v <= 10000) s.ramSpeedMTs = v
  }
  m = text.match(/(\d)\s?(x|\*)\s?\d{1,3}\s?gb/i)
  if (m) s.ramModules = parseInt(m[1])

  // ---- Motherboard ----
  if (slot === 'motherboard' || /motherboard/.test(name)) {
    if (/micro[-\s]?itx|mini[-\s]?itx|\bitx\b/.test(text)) s.moboFormFactor = 'ITX'
    else if (/micro[-\s]?atx|\bmatx\b|micro atx/.test(text)) s.moboFormFactor = 'mATX'
    else if (/\batx\b|full[-\s]?atx|e[-\s]?atx|h610|b760|z790|b850|x870/.test(text) && !/micro|mini/.test(text)) {
      // chipset implies desktop board; size still often unstated → keep null unless explicit
      if (/full[-\s]?atx|\be-?atx\b/.test(text)) s.moboFormFactor = 'ATX'
    }
    const ch = text.match(/\b(b450|b550|b650|b840|b850|x370|x470|x570|x670|x870|a520|a620|h510|h510m|h610|h610m|h670|h770|b760|z390|z490|z590|z690|z790|z890|h81|b85)\b/i)
    if (ch) s.chipset = ch[0].toUpperCase()
    m = text.match(/(\d)\s?(DIMM|RAM\s?SLOT|SLOTS)/i)
    if (m) s.ramSlots = parseInt(m[1])
    m = text.match(/max\.?\s?(?:of\s?)?(\d{2,3})\s?gb/i)
    if (m) s.maxRamGB = parseInt(m[1])
    if (/m\.2|nvme/.test(text)) {
      m = text.match(/(\d)\s?(m\.2|nvme)/i)
      s.m2Slots = m ? parseInt(m[1]) : 1
    }
    m = text.match(/(\d{1,2})\s?sata/i)
    if (m) s.sataPorts = parseInt(m[1])
  }

  // ---- PSU ----
  if (slot === 'psu' || /power supply|psu/.test(name)) {
    m = text.match(/(\d{3,4})\s?w(?:att)?\b/i)
    if (m) {
      const w = parseInt(m[1])
      if (w >= 300 && w <= 2000) s.psuWatts = w
    }
    if (/atx|sfx|sfx-l/.test(text)) {
      s.psuFormFactor = /sfx/.test(text) ? 'SFX' : 'ATX'
    }
    const conn: string[] = []
    if (/24\s?pin|24pin|motherboard/.test(text)) conn.push('24pin')
    if (/8\s?pin.*cpu|cpu.*8\s?pin|4\+4|eps/.test(text)) conn.push('8pin-cpu')
    if (/pcie|6\+2|6pin|8pin.*gpu|gpu.*8pin/.test(text)) conn.push('pcie-8pin')
    if (/12v-?2x6|12vhpwr|16\s?pin/.test(text)) conn.push('12vhpwr')
    if (conn.length) s.psuConnectors = conn
  }

  // ---- Case (incl. bundled PSU) ----
  if (slot === 'case' || /case|chassis|tower/.test(name)) {
    const ff: string[] = []
    if (/mini[-\s]?itx|micro[-\s]?itx/.test(text)) ff.push('ITX')
    if (/micro[-\s]?atx|matx/.test(text)) ff.push('mATX')
    if (/\batx\b|full[-\s]?tower|mid[-\s]?tower|tower/.test(text) && !/only/.test(text)) ff.push('ATX')
    if (ff.length) s.caseFormFactors = ff
    m = text.match(/(\d{3,4})\s?mm.*?(gpu|vga|graphics|card)/i) || text.match(/gpu.*?(\d{3,4})\s?mm/i)
    if (m) s.caseGpuMaxLengthMM = parseInt(m[1])
    m = text.match(/(\d{3,4})\s?w(?:att)?\s*(?:power supply|psu|\+.*psu)/i) || text.match(/\+\s*.*?(\d{3,4})\s?w/i)
    if (m) {
      const w = parseInt(m[1])
      if (w >= 300 && w <= 2000) s.bundledPsuWatts = w
    }
  }

  // ---- GPU ----
  if (slot === 'gpu' || /graphics card|geforce|radeon|rtx|gtx|rx\s?\d/i.test(name)) {
    m = text.match(/(\d{3})\s?mm/i)
    if (m) {
      const l = parseInt(m[1])
      if (l >= 100 && l <= 600) s.gpuLengthMM = l
    }
    const pc: string[] = []
    if (/12v-?2x6|12vhpwr|16\s?pin|native power/.test(text)) pc.push('12vhpwr')
    if (/8\s?pin/.test(text)) pc.push('8pin')
    if (/6\s?pin/.test(text)) pc.push('6pin')
    if (pc.length) s.gpuPowerConnectors = pc
    m = text.match(/(\d{2,3})\s?w\b/i)
    if (m) {
      const w = parseInt(m[1])
      if (w >= 50 && w <= 600) s.gpuPowerWatts = w
    }
  }

  // ---- CPU cooler / fans ----
  if (/cooler|aio|liquid|fan|radiator/i.test(name) && !/graphics|power supply/.test(name)) {
    m = text.match(/(\d{3})\s?mm/i)
    if (m) {
      const l = parseInt(m[1])
      if (l === 120 || l === 140 || l === 240 || l === 280 || l === 360 || l === 420) {
        s.radiatorSizeMM = l
        s.coolerType = 'aio'
      }
    }
    m = text.match(/(\d{2,3})\s?(mm)?\s*(case\s?)?fan/i) || text.match(/fan.*?(\d{2,3})/i)
    if (m && !s.radiatorSizeMM) {
      const f = parseInt(m[1])
      if (f === 40 || f === 60 || f === 80 || f === 92 || f === 120 || f === 140) s.fanSizeMM = f
    }
    if (/air cooler|tower cooler|cpu cooler/.test(text) && !s.coolerType) s.coolerType = 'air'
    if (/aio|liquid|360|240|280/.test(text) && !s.coolerType) s.coolerType = 'aio'
    const socks = text.match(/lga[\s-]?\d{4}|am[45]\b/g)
    if (socks) s.coolerSockets = socks.map((x) => x.toUpperCase().replace(/[\s-]/g, ''))
  }

  // ---- Storage ----
  if (slot === 'storage' || /ssd|hdd|nvme|storage|drive/.test(name)) {
    if (/nvme|pci-?e.*m\.?2|m\.?2.*nvme/.test(text)) { s.storageType = 'NVMe'; s.storageInterface = 'PCIe' }
    else if (/sata/.test(text) && /ssd|2\.5/.test(text)) { s.storageType = 'SATA'; s.storageInterface = 'SATA' }
    else if (/hdd|hard drive|7200|5400/.test(text)) s.storageType = 'HDD'
    else if (/ssd|solid state|2\.5|sata/.test(text)) s.storageType = 'SSD'
  }

  // ---- CPU TDP (rarely in names) ----
  m = text.match(/(\d{2,3})\s?w\s*(tdp|power|tjp)/i)
  if (m) {
    const w = parseInt(m[1])
    if (w >= 15 && w <= 400) s.cpuTdpW = w
  }

  return s
}

export function productText(p: any): string {
  return textOf(p)
}
