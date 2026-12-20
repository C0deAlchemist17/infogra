// Attribute normalization for storefront filtering.
// Produces canonical values for equivalent specs without altering sources.
// All functions are pure and idempotent.

export function normalizeRam(value: unknown): string | null {
  if (value === null || value === undefined) return null
  const s = String(value).trim().toLowerCase()
  if (!s) return null
  // "8GB", "8 GB", "8192MB", "8GB DDR4" → canonical "8GB"
  const mb = s.match(/(\d+(?:\.\d+)?)\s*(mb|mib|meg)/)
  if (mb && !/gb|gib|gig/.test(s)) {
    const gb = Number(mb[1]) / 1024
    return `${Number.isInteger(gb) ? gb : Math.round(gb * 10) / 10}GB`
  }
  const gb = s.match(/(\d+(?:\.\d+)?)\s*(gb|gib|gig)/)
  if (gb) return `${Number(gb[1])}GB`
  return null
}

export function normalizeStorage(value: unknown): string | null {
  if (value === null || value === undefined) return null
  const s = String(value).trim().toLowerCase()
  if (!s) return null
  const tb = s.match(/(\d+(?:\.\d+)?)\s*(tb|tib)/)
  if (tb && !/gb|gib|gig/.test(s.replace(/tb|tib/g, ''))) {
    const gb = Number(tb[1]) * 1024
    return `${Number.isInteger(gb) ? gb : Math.round(gb * 10) / 10}GB`
  }
  const gb = s.match(/(\d+(?:\.\d+)?)\s*(gb|gib|gig)/)
  if (gb) return `${Number(gb[1])}GB`
  return null
}

export function normalizeScreenSize(value: unknown): string | null {
  if (value === null || value === undefined) return null
  const s = String(value).trim().toLowerCase()
  const m = s.match(/(\d+(?:\.\d+)?)\s*(?:inch|inches|"|''|in\b)/) || s.match(/(\d+(?:\.\d+)?)\s*['"]?/)
  if (!m) return null
  const n = Number(m[1])
  return `${Number.isInteger(n) ? n : n.toFixed(1)}"`
}

export function normalizeBrand(value: unknown): string | null {
  if (value === null || value === undefined) return null
  const s = String(value).trim()
  if (!s) return null
  // Title-case consistently; collapse whitespace
  return s.replace(/\s+/g, ' ').split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ')
}

export function normalizeProcessor(value: unknown): string | null {
  if (value === null || value === undefined) return null
  const s = String(value).trim()
  if (!s) return null
  // "Intel Core i5-12400" → keep family + model digits, drop marketing fluff
  const m = s.match(/(i[3579][-\s]?\d{4,5}[a-z]*|ryzen\s?[3579]\s?\d{4}[a-z]*|core\s?ultra\s?\d|pentium|celeron|snapdragon\s?\d+\s?gen\s?\d|exynos\s?\d+)/i)
  if (m) return m[0].replace(/\s+/g, ' ').toUpperCase().replace(/^I([3579])/, 'Core i$1')
  return s
}

export function normalizeGpu(value: unknown): string | null {
  if (value === null || value === undefined) return null
  const s = String(value).trim()
  if (!s) return null
  // "NVIDIA GeForce RTX 4060" / "RTX4060" → "RTX 4060"
  const m = s.match(/(rtx|gtx|rx)\s?-?\s?(\d{3,4})(\s?(ti|super|xt))?/i)
  if (m) {
    const series = m[1].toUpperCase()
    const suffix = m[3] ? ` ${m[3].trim().toUpperCase()}` : ''
    return `${series} ${m[2]}${suffix}`
  }
  const intel = s.match(/(arc|iris|uhd|xe)\s?([a-z]?\d*)/i)
  if (intel) return `${intel[1]} ${intel[2] || ''}`.trim().toUpperCase()
  if (/integrated|onboard|intel hd/i.test(s)) return 'Integrated'
  return s
}

export function normalizeNetwork(value: unknown): string | null {
  if (value === null || value === undefined) return null
  const s = String(value).trim().toLowerCase()
  if (!s) return null
  if (/\b5g\b/.test(s)) return '5G'
  if (/\b4g\b|lte/.test(s)) return '4G/LTE'
  if (/\b3g\b|h\+/.test(s)) return '3G'
  if (/\b2g\b|edge/.test(s)) return '2G'
  return null
}

export function normalizeOs(value: unknown): string | null {
  if (value === null || value === undefined) return null
  const s = String(value).trim()
  if (!s) return null
  const l = s.toLowerCase()
  if (/windows\s?11/.test(l)) return 'Windows 11'
  if (/windows\s?10/.test(l)) return 'Windows 10'
  if (/windows/.test(l)) return 'Windows'
  if (/macos|os\s?x|mac\s?os/.test(l)) return 'macOS'
  if (/android/.test(l)) return 'Android'
  if (/ios|iphone os/.test(l)) return 'iOS'
  if (/linux|ubuntu|fedora|mint/.test(l)) return 'Linux'
  if (/chromeos|chrome os/.test(l)) return 'ChromeOS'
  if (/dos/.test(l)) return 'DOS'
  if (/freebsd|bsd/.test(l)) return 'BSD'
  return s
}

export function normalizeCondition(value: unknown): string | null {
  if (value === null || value === undefined) return null
  const s = String(value).trim().toLowerCase().replace(/[_-]+/g, ' ')
  if (!s) return null
  if (s === 'new' || s === 'brand new') return 'New'
  if (/refurb|renew|used|second|pre.?own/.test(s)) return 'Used/Refurbished'
  if (/open.?box/.test(s)) return 'Open Box'
  return s.charAt(0).toUpperCase() + s.slice(1)
}

// Capacity is ambiguous (RAM vs storage share the spec key). Normalize any
// memory/disk unit to canonical GB: MB→GB, GB→GB, TB→1024GB.
export function normalizeCapacity(value: unknown): string | null {
  if (value === null || value === undefined) return null
  const s = String(value).trim().toLowerCase()
  if (!s) return null
  const tb = s.match(/(\d+(?:\.\d+)?)\s*(tb|tib)/)
  if (tb) return `${Number(tb[1]) * 1024}GB`
  const gb = s.match(/(\d+(?:\.\d+)?)\s*(gb|gib|gig)/)
  if (gb) return `${Number(gb[1])}GB`
  const mb = s.match(/(\d+(?:\.\d+)?)\s*(mb|mib)/)
  if (mb) {
    const gb = Number(mb[1]) / 1024
    return `${Number.isInteger(gb) ? gb : Math.round(gb * 10) / 10}GB`
  }
  return null
}

// Keys that trigger specialized normalizers; everything else passes through trimmed.
const SPECIAL: Record<string, (v: unknown) => string | null> = {
  ram: normalizeRam, memory: normalizeRam, 'ram size': normalizeRam,
  storage: normalizeStorage, 'storage capacity': normalizeStorage, ssd: normalizeStorage, hdd: normalizeStorage,
  capacity: normalizeCapacity,
  'screen size': normalizeScreenSize, display: normalizeScreenSize, 'display size': normalizeScreenSize, size: normalizeScreenSize,
  brand: normalizeBrand, manufacturer: normalizeBrand, vendor: normalizeBrand,
  processor: normalizeProcessor, cpu: normalizeProcessor,
  gpu: normalizeGpu, graphics: normalizeGpu, 'graphics card': normalizeGpu, vga: normalizeGpu,
  network: normalizeNetwork, connectivity: normalizeNetwork, 'network type': normalizeNetwork,
  os: normalizeOs, 'operating system': normalizeOs,
  condition: normalizeCondition,
}

export function normalizedSpecValue(key: string, value: unknown): string | null {
  if (value === null || value === undefined) return null
  const k = key.trim().toLowerCase()
  const fn = SPECIAL[k]
  if (fn) return fn(value)
  const s = String(value).trim()
  return s === '' ? null : s
}
