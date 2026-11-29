const CATEGORY_TERMS: ReadonlyArray<readonly [string, readonly string[]]> = [
  ['spare-parts', ['spare part', 'replacement part', 'repair part', 'laptop battery', 'battery replacement', 'laptop fan', 'touchpad', 'trackpad', 'قطع غيار', 'قطعه غيار', 'قطع غيار الكمبيوتر', 'قطع غيار لابتوب', 'بطارية لابتوب', 'مروحة لابتوب']],
  ['phones', ['smartphone', 'smartphones', 'mobile phone', 'mobile phones', 'cell phone', 'cell phones', 'cellphone', 'handset', 'android phone', 'iphone', 'galaxy phone', 'phone', 'phones', 'mobile', 'mobiles', 'موبايل', 'موبايلات', 'موبيل', 'جوال', 'جوالات', 'تليفون', 'تليفونات', 'تلفون', 'هاتف', 'هواتف', 'ايفون', 'آيفون', 'سمارت فون']],
  ['security-systems', ['security system', 'security camera', 'security cameras', 'surveillance camera', 'surveillance cameras', 'surveillance', 'ip camera', 'cctv', 'nvr', 'dvr', 'alarm system', 'كاميرا مراقبة', 'كاميرات مراقبة', 'كاميرا امنيه', 'كاميرات امنيه', 'نظام مراقبة', 'انظمة مراقبه', 'نظام انذار', 'انذار']],
  ['speakers', ['bluetooth speaker', 'computer speaker', 'pc speaker', 'speaker system', 'loudspeaker', 'soundbar', 'sound bar', 'subwoofer', 'speaker', 'speakers', 'سماعات بلوتوث', 'سماعة بلوتوث', 'سماعات كمبيوتر', 'سماعات', 'مكبرات صوت', 'مكبر صوت', 'سبيكر', 'ساوند بار', 'ووفر']],
  ['laptops', ['notebook computer', 'portable computer', 'portable pc', 'gaming laptop', 'chromebook', 'ultrabook', 'netbook', 'notebook', 'laptop', 'lap top', 'laptops', 'lap', 'lab', 'لابتوبات', 'اللابتوب', 'لابتوب', 'لاب توبات', 'لاب توب', 'لابوتوب', 'اللاب', 'لابات', 'لاب', 'كمبيوتر محمول', 'حاسب محمول', 'نوت بوك', 'نوتبوك', 'كروم بوك', 'كرومبوك', 'الترا بوك']],
  ['monitors', ['computer monitor', 'gaming monitor', 'external monitor', 'desktop monitor', 'computer screen', 'lcd monitor', 'led monitor', 'display monitor', 'monitor', 'monitors', 'display', 'displays', 'screen', 'screens', 'شاشات كمبيوتر', 'شاشة كمبيوتر', 'شاشات', 'شاشة', 'شاشه', 'مونيتور', 'مونيتورات', 'ديسبلاي', 'شاشة خارجية', 'شاشه خارجيه', 'شاشة عرض', 'شاشة العاب', 'شاشة جيمنج']],
  ['graphics-cards', ['graphics processing unit', 'graphics card', 'graphics cards', 'graphic card', 'video card', 'video cards', 'discrete graphics', 'video adapter', 'geforce', 'radeon', 'gpu', 'vga', 'rtx', 'gtx', 'rx', 'كروت شاشة', 'كرت شاشة', 'كارت شاشة', 'كروت جرافيك', 'كارت جرافيك', 'كرت جرافيك', 'بطاقة رسومات', 'بطاقة رسوميات', 'معالج رسومي', 'جرافيكس', 'جرافيك']],
  ['processors', ['central processing unit', 'computer processor', 'processor', 'processors', 'cpu', 'معالجات', 'معالج', 'بروسيسور', 'بروسسور', 'بروسيسورات', 'بروسيس']],
  ['motherboards', ['motherboard', 'motherboards', 'mainboard', 'system board', 'mobo', 'ماذربورد', 'مذربورد', 'مازر بورد', 'لوحة ام', 'لوحه ام', 'مين بورد']],
  ['ram', ['random access memory', 'memory module', 'ram module', 'ddr3', 'ddr4', 'ddr5', 'sodimm', 'udimm', 'ram', 'dimm', 'ddr', 'ميموري', 'رامات', 'رام', 'ذاكرة عشوائية']],
  ['storage', ['solid state drive', 'hard disk drive', 'hard disk', 'hard drive', 'flash drive', 'usb drive', 'storage drive', 'storage', 'ssd', 'hdd', 'nvme', 'disk', 'هارد ديسك', 'هارد', 'قرص صلب', 'وحدة تخزين', 'تخزين', 'استوريج']],
  ['mice', ['gaming mouse', 'computer mouse', 'wireless mouse', 'mousepad', 'mouse pad', 'trackball', 'mouse', 'mice', 'ماوس', 'ماوس باد', 'فأرة', 'فاره']],
  ['keyboards', ['gaming keyboard', 'mechanical keyboard', 'computer keyboard', 'keyboard', 'keyboards', 'keypad', 'كيبورد', 'لوحة مفاتيح', 'لوحه مفاتيح']],
  ['headsets', ['gaming headset', 'wireless headphones', 'noise cancelling headphones', 'headphones', 'headphone', 'headset', 'earphones', 'earphone', 'earbuds', 'tws', 'سماعات رأس', 'سماعة رأس', 'هيدست', 'هيدفون', 'ايرفونز', 'ايربودز']],
  ['routers-networking', ['wireless router', 'wifi router', 'mesh wifi', 'access point', 'network switch', 'ethernet', 'networking', 'network', 'router', 'modem', 'wifi', 'راوتر', 'شبكة', 'شبكه', 'سويتش', 'مودم', 'اكسس بوينت']],
  ['power-supplies', ['power supply unit', 'power supply', 'psu', 'power bank', 'باور سبلاي', 'باور بانك']],
  ['cases', ['computer case', 'desktop case', 'pc case', 'computer chassis', 'chassis', 'tower case', 'كيس كمبيوتر', 'كيس']],
  ['desktops', ['all in one pc', 'all in one', 'desktop computer', 'desktop pc', 'gaming desktop', 'mini pc', 'workstation', 'desktop', 'aio', 'كمبيوتر مكتبي', 'ديسكتوب']],
  ['printers', ['multifunction printer', 'laser printer', 'inkjet printer', 'photo printer', 'scanner', 'printer', 'printers', 'طابعة', 'طابعه', 'طابعات', 'اسكانر', 'ماسح ضوئي']],
  ['home-appliances', ['home appliance', 'air conditioner', 'air fryer', 'washing machine', 'coffee maker', 'refrigerator', 'microwave', 'vacuum cleaner', 'vacuum', 'blender', 'kettle', 'ثلاجة', 'ميكروويف', 'غسالة', 'قلاية', 'مكنسة', 'خلاط', 'غلاية', 'تكييف']],
  ['accessories', ['computer accessory', 'computer accessories', 'accessory', 'accessories', 'peripheral', 'peripherals', 'webcam', 'microphone', 'charger', 'usb', 'cable', 'stand', 'adapter', 'dock', 'hub', 'اكسسوار', 'اكسسوارات', 'كابل', 'كابلات', 'شاحن', 'شواحن', 'ستاند', 'ادابتر', 'ويب كام', 'مايكروفون']],
]

const BRAND_TERMS = [
  'acer', 'amd', 'apple', 'asus', 'brother', 'canon', 'corsair', 'dell', 'epson',
  'gigabyte', 'hp', 'huawei', 'intel', 'kingston', 'lenovo', 'lg', 'logitech',
  'msi', 'nvidia', 'razer', 'samsung', 'seagate', 'tp-link', 'western digital',
  'xiaomi', 'realme', 'nokia',
]

function normalizeText(value: string): string {
  const westernDigits = '0123456789'
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩'
  return value
    .replace(/[٠-٩]/g, (digit) => westernDigits.charAt(arabicDigits.indexOf(digit)))
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function termMatchPosition(text: string, value: string): number | undefined {
  const term = normalizeText(value)
  if (/^[a-z0-9][a-z0-9 .'-]*$/i.test(term)) {
    const variants = term.endsWith('s') ? [term, term.slice(0, -1)] : [term, `${term}s`]
    return variants.map((variant) => {
      const escaped = variant.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')
      const match = new RegExp(`(^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`, 'i').exec(text)
      return match ? match.index + match[1].length : undefined
    }).find((position): position is number => position !== undefined)
  }

  const variants = [term, `ال${term}`]
  for (const variant of variants) {
    const escaped = variant.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')
    const match = new RegExp(`(^|[^\\u0600-\\u06FF])${escaped}(?=$|[^\\u0600-\\u06FF])`).exec(text)
    if (match) return match.index + match[1].length
  }
  return undefined
}

function containsTerm(text: string, value: string): boolean {
  return termMatchPosition(text, value) !== undefined
}

export function detectCatalogCategory(value: string): string | undefined {
  const text = normalizeText(value)
  const matches = CATEGORY_TERMS.flatMap(([category, terms], categoryOrder) =>
    terms.flatMap((term) => {
      const position = termMatchPosition(text, term)
      return position === undefined ? [] : [{ category, position, length: normalizeText(term).length, categoryOrder }]
    })
  )

  return matches.sort((a, b) =>
    a.position - b.position || b.length - a.length || a.categoryOrder - b.categoryOrder
  )[0]?.category
}

export function isCatalogShoppingQuery(value: string): boolean {
  const text = normalizeText(value)
  if (detectCatalogCategory(text)) return true

  return /\b(?:products?|items?|catalog|store|shop|shopping|stock|availability|available|buy|purchase|price|in stock|out of stock|do you have|what do you have)\b|عندكم|عندك|متوفر|متاح|منتج|الكتالوج|المتجر/i.test(text) ||
    BRAND_TERMS.some((brand) => containsTerm(text, brand))
}

export function isGenericShowAllRequest(value: string): boolean {
  const text = normalizeText(value)
  if (detectCatalogCategory(text)) return false

  return /\b(?:show|list|browse|display)(?:\s+me)?\s+all(?:\s+the)?(?:\s+(?:products?|items?))?\b|\ball\s+(?:products?|items?)\b|\breset\b|كل المنتجات|وريني كل(?: حاجه| شيء)?/i.test(text)
}

export function isCategoryShowAllRequest(value: string): boolean {
  const text = normalizeText(value)
  return Boolean(detectCatalogCategory(text)) &&
    (/\b(?:show|list|browse|display)(?:\s+me)?\s+all\b|\ball(?:\s+the)?\b|وريني كل|اعرض كل/i.test(text))
}
