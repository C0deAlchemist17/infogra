import React, { createContext, useContext, useState, ReactNode } from 'react'
import { I18nManager } from 'react-native'

export type Locale = 'ar' | 'en'

const STR = {
  ar: {
    appName: 'INFOGRA',
    tagline: 'التكنولوجيا والحلول الذكية',
    home: 'الرئيسية', store: 'المتجر', search: 'بحث', cart: 'السلة', assistant: 'المساعد', more: 'المزيد',
    searchPlaceholder: 'ابحث عن المنتجات...',
    all: 'الكل', categories: 'الفئات', brands: 'العلامات', price: 'السعر', condition: 'الحالة',
    new_: 'جديد', used: 'مستعمل', sort: 'ترتيب', filters: 'الفلاتر', apply: 'تطبيق', clear: 'مسح',
    addToCart: 'أضف للسلة', addedToCart: 'تمت الإضافة', outOfStock: 'غير متوفر', inStock: 'متوفر',
    total: 'الإجمالي', checkout: 'اطلب عبر واتساب', emptyCart: 'سلتك فارغة', browseStore: 'تصفح المتجر',
    productDetails: 'تفاصيل المنتج', description: 'الوصف', specifications: 'المواصفات', related: 'منتجات مشابهة',
    qty: 'الكمية', remove: 'حذف', security: 'أنظمة المراقبة', phones: 'موبايلات', laptops: 'لابتوبات',
    desktops: 'كمبيوتر', gpus: 'كروت شاشة', monitors: 'شاشات', accessories: 'إكسسوارات',
    speakers: 'مكبرات', headsets: 'سماعات', storage: 'تخزين', psu: 'باور سبلاي', cases: 'كيسات',
    keyboards: 'كيبورد', mice: 'ماوس', ram: 'رامات', mobo: 'ماذربورد', cpu: 'معالجات',
    routers: 'شبكات', printers: 'طابعات', buildPC: 'جمّع جهازك', pcBuilder: 'منشئ الجهاز',
    assistantTitle: 'مساعد INFOGRA', askMe: 'اسأل عن أي منتج...', send: 'إرسال',
    thinking: 'جاري التفكير...', noResults: 'لا توجد نتائج', loading: 'جاري التحميل...',
    items: 'منتج', page: 'صفحة', next: 'التالي', previous: 'السابق', language: 'English',
    buildTitle: 'جمّع جهازك بنفسك', selectComponent: 'اختر المكون', compatible: 'متوافق',
    incompatible: 'غير متوافق', unverified: 'يحتاج تحقق', clearBuild: 'تفريغ', validate: 'فحص التوافق',
    whatsappOrder: 'اطلب عبر واتساب', share: 'مشاركة', saveBuild: 'حفظ التجميعة',
    estWattage: 'استهلاك تقديري', missingInfo: 'بيانات ناقصة — يحتاج تحقق',
  },
  en: {
    appName: 'INFOGRA',
    tagline: 'Technology & Smart Solutions',
    home: 'Home', store: 'Store', search: 'Search', cart: 'Cart', assistant: 'Assistant', more: 'More',
    searchPlaceholder: 'Search products...',
    all: 'All', categories: 'Categories', brands: 'Brands', price: 'Price', condition: 'Condition',
    new_: 'New', used: 'Used', sort: 'Sort', filters: 'Filters', apply: 'Apply', clear: 'Clear',
    addToCart: 'Add to Cart', addedToCart: 'Added', outOfStock: 'Out of stock', inStock: 'In stock',
    total: 'Total', checkout: 'Order via WhatsApp', emptyCart: 'Your cart is empty', browseStore: 'Browse Store',
    productDetails: 'Product Details', description: 'Description', specifications: 'Specifications', related: 'Related products',
    qty: 'Qty', remove: 'Remove', security: 'Security & Surveillance', phones: 'Phones', laptops: 'Laptops',
    desktops: 'Desktops', gpus: 'Graphics Cards', monitors: 'Monitors', accessories: 'Accessories',
    speakers: 'Speakers', headsets: 'Headsets', storage: 'Storage', psu: 'Power Supplies', cases: 'Cases',
    keyboards: 'Keyboards', mice: 'Mice', ram: 'RAM', mobo: 'Motherboards', cpu: 'Processors',
    routers: 'Networking', printers: 'Printers', buildPC: 'Build Your PC', pcBuilder: 'PC Builder',
    assistantTitle: 'INFOGRA Assistant', askMe: 'Ask about any product...', send: 'Send',
    thinking: 'Thinking...', noResults: 'No results', loading: 'Loading...',
    items: 'items', page: 'Page', next: 'Next', previous: 'Prev', language: 'العربية',
    buildTitle: 'Build Your Own PC', selectComponent: 'Select component', compatible: 'Compatible',
    incompatible: 'Incompatible', unverified: 'Unverified', clearBuild: 'Clear', validate: 'Validate',
    whatsappOrder: 'Order via WhatsApp', share: 'Share', saveBuild: 'Save Build',
    estWattage: 'Est. wattage', missingInfo: 'Missing data — unverified',
  },
} as const

export type StrKey = keyof typeof STR.ar

const I18nCtx = createContext<{ locale: Locale; t: (k: StrKey) => string; setLocale: (l: Locale) => void }>({
  locale: 'ar', t: (k) => STR.ar[k as StrKey] || k, setLocale: () => {},
})

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('ar')
  const setLocale = (l: Locale) => setLocaleState(l)
  const t = (k: StrKey) => STR[locale][k] ?? STR.en[k] ?? k
  return <I18nCtx.Provider value={{ locale, t, setLocale }}>{children}</I18nCtx.Provider>
}

export function useI18n() {
  return useContext(I18nCtx)
}

export const CATEGORY_AR: Record<string, string> = {
  accessories: 'إكسسوارات', headsets: 'سماعات', laptops: 'لابتوبات', phones: 'موبايلات',
  'security-systems': 'أنظمة مراقبة', speakers: 'مكبرات', desktops: 'كمبيوتر', storage: 'تخزين',
  monitors: 'شاشات', mice: 'ماوس', 'graphics-cards': 'كروت شاشة', keyboards: 'كيبورد',
  motherboards: 'ماذربورد', ram: 'رامات', processors: 'معالجات', 'power-supplies': 'باور سبلاي',
  cases: 'كيسات', printers: 'طابعات', 'routers-networking': 'شبكات', 'home-appliances': 'أجهزة منزلية',
  'spare-parts': 'قطع غيار',
}
export const CATEGORY_EN: Record<string, string> = {
  accessories: 'Accessories', headsets: 'Headsets', laptops: 'Laptops', phones: 'Phones',
  'security-systems': 'Security & Surveillance', speakers: 'Speakers', desktops: 'Desktops', storage: 'Storage',
  monitors: 'Monitors', mice: 'Mice', 'graphics-cards': 'Graphics Cards', keyboards: 'Keyboards',
  motherboards: 'Motherboards', ram: 'RAM', processors: 'Processors', 'power-supplies': 'PSU',
  cases: 'Cases', printers: 'Printers', 'routers-networking': 'Networking', 'home-appliances': 'Home Appliances',
  'spare-parts': 'Spare Parts',
}
