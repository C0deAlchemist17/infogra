function normalizeSearchText(value: string) {
  return (value || '')
    .toLowerCase()
    .replace(/[ً-ْٰ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\u064B-\u065F\u0670]/g, '')
}

const AR_TO_EN_SEARCH: Record<string, string[]> = {
  'شاشه': ['monitor', 'screen', 'display'],
  'شاشات': ['monitor', 'screen', 'display'],
  'لاب توب': ['laptop', 'notebook'],
  'لاب': ['laptop', 'notebook'],
  'لابتوب': ['laptop', 'notebook'],
  'لاباتوب': ['laptop'],
  'كمبيوتر': ['desktop', 'pc', 'computer'],
  'جهاز': ['desktop', 'pc', 'computer', 'laptop'],
  'كيبورد': ['keyboard'],
  'لوحه مفاتيح': ['keyboard'],
  'ماوس': ['mouse', 'mice'],
  'فاره': ['mouse'],
  'سماعه': ['headset', 'headphone', 'earphone', 'earbud', 'earbuds'],
  'سماعات': ['headset', 'headphones'],
  'هيدفون': ['headset', 'headphone'],
  'هيدفونات': ['headset', 'headphones'],
  'رام': ['ram', 'memory', 'ddr'],
  'رامات': ['ram', 'memory'],
  'ذاكره': ['ram', 'memory'],
  'معالج': ['processor', 'cpu', 'ryzen', 'core i'],
  'معالجات': ['processor', 'cpu'],
  'بروسيسور': ['processor', 'cpu'],
  'كارت': ['card', 'gpu'],
  'كارت شاشه': ['graphics', 'gpu', 'video card'],
  'جرافيك': ['graphics', 'gpu'],
  'مذربورد': ['motherboard'],
  'مادر بورد': ['motherboard'],
  'بور سبلاي': ['power supply', 'psu'],
  'باور': ['power', 'psu'],
  'كيس': ['case', 'chassis'],
  'مبرد': ['cooling', 'cooler', 'fan'],
  'تبريد': ['cooling', 'cooler'],
  'تخزين': ['storage', 'ssd', 'hdd', 'nvme'],
  'هارد': ['storage', 'ssd', 'hdd', 'drive'],
  'فلاش': ['usb', 'flash'],
  'طابعه': ['printer'],
  'راوتر': ['router', 'networking', 'wifi'],
  'شبكه': ['network', 'router', 'ethernet'],
  'مايك': ['microphone', 'mic'],
  'مايكروفون': ['microphone', 'mic'],
  'سبيكر': ['speaker'],
  'مكبر': ['speaker'],
  'ساوند': ['sound', 'audio', 'speaker'],
  'اكسسوار': ['accessory', 'accessories'],
  'اكسسوارات': ['accessory', 'accessories'],
  'شاحن': ['charger', 'charging'],
  'كابل': ['cable'],
  'هرتز': ['hz'],
  'بوصه': ['inch'],
  'انش': ['inch'],
  'جيجا': ['gb'],
  'تيرا': ['tb'],
  'برو': ['pro'],
  'جرافيكس': ['graphics'],
}

function searchTokenMatches(token: string, haystack: string) {
  if (haystack.includes(token)) return true
  const synonyms = AR_TO_EN_SEARCH[token]
  return !!synonyms && synonyms.some((synonym) => haystack.includes(synonym))
}

export function productSearchMatches(query: string, values: readonly unknown[]) {
  const search = normalizeSearchText(query.trim())
  if (!search) return true

  const haystack = normalizeSearchText(values
    .filter((value) => value !== null && value !== undefined)
    .map((value) => typeof value === 'string' ? value : JSON.stringify(value))
    .join(' '))

  if (haystack.includes(search)) return true
  const tokens = search.split(/\s+/).filter((token) => token.length > 1)
  return tokens.length > 0 && tokens.every((token) => searchTokenMatches(token, haystack))
}
