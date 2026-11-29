import { ComponentSlot, SLOT_CATEGORIES } from './specs'

export interface PcCatalogProduct {
  name?: string
  category?: string
  categories?: string[]
}

const SYSTEM_PRODUCT = /\b(?:ready\s*pc|workstation|tower\s*pc|desktop\s*pc|mini\s*pc|all[- ]?in[- ]?one\s*pc|notebook|laptop|tablet)\b/i

function isComponentForSlot(product: PcCatalogProduct, slot: ComponentSlot): boolean {
  const name = product.name || ''

  switch (slot) {
    case 'cpu':
      return !SYSTEM_PRODUCT.test(name)
        && !/\bfood processor\b|thermal (?:grease|paste)|anti[- ]?bending|bracket|support frame/i.test(name)
        && /\b(?:processor|cpu|ryzen|xeon|pentium|celeron|core ultra|core i[3579])\b/i.test(name)
    case 'motherboard':
      return !SYSTEM_PRODUCT.test(name)
        && !/\b(?:battery|bracket|screw|socket cover)\b|\+/i.test(name)
        && /\b(?:motherboard|mainboard)\b/i.test(name)
    case 'ram':
      return !SYSTEM_PRODUCT.test(name)
        && !/\b(?:laptop|notebook|sodimm|so-dimm|tablet|memory card|micro\s?sd)\b/i.test(name)
        && /\b(?:ram|ddr[345])\b/i.test(name)
    case 'gpu':
      return !SYSTEM_PRODUCT.test(name)
        && !/\b(?:holder|bracket|support|mount|waterblock|backplate|sag)\b/i.test(name)
        && /\b(?:graphics card|graphic card|video card|gpu|geforce|radeon|quadro|rtx|gtx|rx\s?\d)\b/i.test(name)
    case 'storage':
      return !/\b(?:cable|caddy|adapter|enclosure|dock|bracket|holder|bag|card reader|memory card)\b/i.test(name)
        && /\b(?:ssd|hdd|nvme|hard drive|solid state drive)\b/i.test(name)
    case 'psu':
      return !/\b(?:camera|cctv|ups|uninterruptible|security|adapter|charger|power bank|battery)\b/i.test(name)
        && /\b(?:power supply|psu)\b/i.test(name)
    case 'case':
      return !SYSTEM_PRODUCT.test(name)
        && !/\b(?:phone|mobile|tablet|camera|carrying|keyboard)\s+case\b/i.test(name)
        && /\b(?:case|chassis)\b/i.test(name)
    case 'cooler':
      return !SYSTEM_PRODUCT.test(name)
        && !/\b(?:ssd|nvme|hard drive|air conditioner)\b/i.test(name)
        && /\b(?:cpu|processor)\b.*\bcooler\b|\bcooler\b.*\b(?:cpu|processor)\b|\baio\b|\bliquid\s+(?:freezer|cooler)\b|\bair cooler\b|\bheatsink\b/i.test(name)
    case 'fans':
      return !SYSTEM_PRODUCT.test(name)
        && /\b(?:case fan|fan kit|chassis fan|system fan)\b/i.test(name)
  }
}

export function getPcBuilderProducts<T extends PcCatalogProduct>(
  products: readonly T[],
  slot: ComponentSlot,
): T[] {
  const categories = SLOT_CATEGORIES[slot]
  return products.filter((product) => {
    const categoryMatches = categories.includes(product.category || '')
      || (product.categories || []).some((category) => categories.includes(category))
    return categoryMatches && isComponentForSlot(product, slot)
  })
}
