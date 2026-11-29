'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  ChevronDown,
  ChevronRight,
  Home,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  ShoppingCart,
  Grid2X2,
  X,
} from 'lucide-react'
import { useCart } from '@/lib/store/cart-context'
import { useLanguage } from '@/providers/LanguageProvider'
import { mainNavigation, siteConfig } from '@/lib/navigation'

const storeCategories = [
  { name: 'Laptops', nameAr: 'لابتوبات', slug: 'laptops' },
  { name: 'Desktops', nameAr: 'كمبيوتر مكتبي', slug: 'desktops' },
  { name: 'Monitors', nameAr: 'شاشات', slug: 'monitors' },
  { name: 'Processors', nameAr: 'معالجات', slug: 'processors' },
  { name: 'Graphics Cards', nameAr: 'كروت شاشة', slug: 'graphics-cards' },
  { name: 'Motherboards', nameAr: 'ماذربورد', slug: 'motherboards' },
  { name: 'RAM', nameAr: 'رامات', slug: 'ram' },
  { name: 'Storage', nameAr: 'تخزين', slug: 'storage' },
  { name: 'Power Supplies', nameAr: 'باور سبلاي', slug: 'power-supplies' },
  { name: 'Cases', nameAr: 'كيسات', slug: 'cases' },
  { name: 'Keyboards', nameAr: 'كيبورد', slug: 'keyboards' },
  { name: 'Mice', nameAr: 'ماوس', slug: 'mice' },
  { name: 'Headsets', nameAr: 'سماعات', slug: 'headsets' },
  { name: 'Speakers', nameAr: 'مكبرات الصوت', slug: 'speakers' },
  { name: 'Phones & Tablets', nameAr: 'موبايلات وتابلت', slug: 'phones' },
  { name: 'Printers', nameAr: 'طابعات', slug: 'printers' },
  { name: 'Networking', nameAr: 'شبكات', slug: 'routers-networking' },
  { name: 'Security & Surveillance', nameAr: 'أنظمة المراقبة والأمان', slug: 'security-systems' },
  { name: 'Home Appliances', nameAr: 'أجهزة منزلية', slug: 'home-appliances' },
  { name: 'Spare Parts', nameAr: 'قطع غيار', slug: 'spare-parts' },
  { name: 'Accessories', nameAr: 'إكسسوارات', slug: 'accessories' },
]

export default function MobileNavigation() {
  const pathname = usePathname()
  const router = useRouter()
  const { totalItems } = useCart()
  const { locale, toggleLocale, isRTL } = useLanguage()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [storeCategoriesOpen, setStoreCategoriesOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [searching, setSearching] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuPanelRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen && !searchOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setSearchOpen(false)
        window.requestAnimationFrame(() => menuButtonRef.current?.focus())
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen, searchOpen])

  useEffect(() => {
    if (menuOpen) {
      window.requestAnimationFrame(() => menuPanelRef.current?.querySelector<HTMLButtonElement>('button[aria-label]')?.focus())
    }
  }, [menuOpen])

  useEffect(() => {
    if (searchOpen) {
      window.requestAnimationFrame(() => searchInputRef.current?.focus())
    }
  }, [searchOpen])

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      setResults([])
      setSearching(false)
      return
    }
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      setSearching(true)
      try {
        const response = await fetch(`/api/store/products?search=${encodeURIComponent(trimmed)}&limit=8&page=1`, { signal: controller.signal })
        if (!response.ok) throw new Error('Search failed')
        const data = await response.json()
        setResults(data.products || [])
      } catch (error) {
        if ((error as Error).name !== 'AbortError') setResults([])
      } finally {
        if (!controller.signal.aborted) setSearching(false)
      }
    }, 220)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  const closeMenu = (restoreFocus = true) => {
    setMenuOpen(false)
    if (restoreFocus) window.requestAnimationFrame(() => menuButtonRef.current?.focus())
  }

  const [recentSearches, setRecentSearches] = useState<string[]>([])

  useEffect(() => {
    // Load recent searches from localStorage
    const stored = localStorage.getItem('recentSearches')
    if (stored) {
      try {
        setRecentSearches(JSON.parse(stored))
      } catch {
        setRecentSearches([])
      }
    }
  }, [])

  const saveRecentSearch = (searchTerm: string) => {
    const updated = [searchTerm, ...recentSearches.filter(s => s !== searchTerm)].slice(0, 5)
    setRecentSearches(updated)
    localStorage.setItem('recentSearches', JSON.stringify(updated))
  }

  const submitSearch = () => {
    const trimmed = query.trim()
    if (!trimmed) return
    saveRecentSearch(trimmed)
    setSearchOpen(false)
    router.push(`/store?search=${encodeURIComponent(trimmed)}`)
  }

  const navLabel = (name: string) => {
    if (locale !== 'ar') return name
    return ({
      Home: 'الرئيسية',
      Store: 'المتجر',
      'Build PC': 'جمّع جهازك',
      App: 'التطبيق',
      Services: 'الخدمات',
      Work: 'الأعمال',
      About: 'من نحن',
      Blog: 'المدونة',
      Contact: 'تواصل معنا',
    } as Record<string, string>)[name] || name
  }

  const isActive = (href: string) => href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)

  return (
    <div className="lg:hidden">
      <header className="fixed inset-x-0 top-0 z-[70] h-16 border-b border-white/10 bg-[#020919]/95 backdrop-blur-xl" dir={isRTL ? 'rtl' : 'ltr'} role="banner">
        <div className="mx-auto flex h-full max-w-[1600px] items-center gap-2 px-3" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-white hover:bg-white/10"
            aria-label={locale === 'ar' ? 'فتح القائمة' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-drawer"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/" className="gradient-text shrink-0 text-[17px] font-bold" aria-label="INFOGRA Home">INFOGRA</Link>
          <button
            type="button"
            onClick={() => { setMenuOpen(false); setSearchOpen(true) }}
            className="ml-auto flex h-11 min-w-11 items-center justify-center rounded-lg border border-white/10 bg-white/5 px-3 text-gray-300 hover:border-[#1d54b8]/60"
            aria-label={locale === 'ar' ? 'البحث' : 'Search'}
          >
            <Search className="h-5 w-5" />
          </button>
          <Link href="/store/cart" className="relative flex h-11 w-11 items-center justify-center rounded-lg text-white hover:bg-white/10" aria-label={`${locale === 'ar' ? 'السلة' : 'Cart'}, ${totalItems} items`}>
            <ShoppingBag className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -end-0.5 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1d54b8] px-1 text-[10px] font-bold" aria-hidden="true">{totalItems > 99 ? '99+' : totalItems}</span>
            )}
          </Link>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-[90] bg-black/60" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeMenu() }}>
          <div
            ref={menuPanelRef}
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={locale === 'ar' ? 'التنقل الرئيسي' : 'Main navigation'}
            className={`absolute inset-y-0 flex w-[min(86vw,360px)] flex-col bg-[#0a0a1a] shadow-2xl ${isRTL ? 'left-0' : 'right-0'}`}
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
              <span className="text-base font-semibold">{locale === 'ar' ? 'القائمة' : 'Menu'}</span>
              <button type="button" onClick={() => closeMenu()} className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-white/10" aria-label={locale === 'ar' ? 'إغلاق القائمة' : 'Close menu'}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-y-contain px-3 py-3 [-webkit-overflow-scrolling:touch]" aria-label="Mobile navigation">
              {mainNavigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => closeMenu(false)}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={`mb-1 flex min-h-12 items-center rounded-lg px-3 text-sm ${isActive(item.href) ? 'bg-[#1d54b8]/20 text-[#77a8ed]' : 'text-gray-200 hover:bg-white/5'}`}
                >
                  {navLabel(item.name)}
                </Link>
              ))}

              <div className="my-3 border-t border-white/10" />
              <button
                type="button"
                onClick={() => setStoreCategoriesOpen((open) => !open)}
                className="flex min-h-12 w-full items-center justify-between rounded-lg px-3 text-start text-sm text-gray-200 hover:bg-white/5"
                aria-expanded={storeCategoriesOpen}
              >
                <span>{locale === 'ar' ? 'فئات المتجر' : 'Store Categories'}</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${storeCategoriesOpen ? 'rotate-180' : ''}`} />
              </button>
              {storeCategoriesOpen && (
                <div className="ms-3 border-s border-white/10 ps-2">
                  {storeCategories.map((category) => (
                    <Link
                      key={category.slug}
                      href={`/store?category=${category.slug}`}
                      onClick={() => closeMenu(false)}
                      className="flex min-h-11 items-center justify-between rounded-lg px-3 text-sm text-gray-300 hover:bg-white/5"
                    >
                      <span>{locale === 'ar' ? category.nameAr : category.name}</span>
                      <ChevronRight className={`h-4 w-4 ${isRTL ? 'rotate-180' : ''}`} />
                    </Link>
                  ))}
                </div>
              )}
              <Link href="/store/speakers" onClick={() => closeMenu(false)} className="mt-1 flex min-h-12 items-center rounded-lg px-3 text-sm text-gray-200 hover:bg-white/5">
                {locale === 'ar' ? 'مكبرات الصوت' : 'Speakers'}
              </Link>
              <Link href="/store/used" onClick={() => closeMenu(false)} className="flex min-h-12 items-center rounded-lg px-3 text-sm text-gray-200 hover:bg-white/5">
                {locale === 'ar' ? 'المنتجات المستعملة' : 'Used Products'}
              </Link>
            </nav>
            <div className="shrink-0 border-t border-white/10 p-3 pb-[calc(env(safe-area-inset-bottom)+12px)]">
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => { toggleLocale(); closeMenu(false) }} className="flex min-h-12 items-center justify-center rounded-lg border border-white/10 text-sm">
                  {locale === 'ar' ? 'English' : 'العربية'}
                </button>
                <Link href="/store/cart" onClick={() => closeMenu(false)} className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#1d54b8] text-sm font-medium">
                  <ShoppingBag className="h-4 w-4" /> {locale === 'ar' ? 'السلة' : 'Cart'} ({totalItems})
                </Link>
              </div>
              <a href={`https://wa.me/${siteConfig.whatsapp}`} target="_blank" rel="noopener noreferrer" className="mt-2 flex min-h-12 items-center justify-center gap-2 rounded-lg border border-green-600/50 text-sm text-green-400">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {searchOpen && (
        <div className="fixed inset-0 z-[100] bg-[#020919]" role="dialog" aria-modal="true" aria-label={locale === 'ar' ? 'البحث عن المنتجات' : 'Search products'} dir={isRTL ? 'rtl' : 'ltr'}>
          <div className="flex h-16 items-center gap-2 border-b border-white/10 px-3" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
            <button type="button" onClick={() => setSearchOpen(false)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-white/10" aria-label={locale === 'ar' ? 'إغلاق البحث' : 'Close search'}>
              <X className="h-5 w-5" />
            </button>
            <div className="relative flex-1">
              <Search className="absolute inset-inline-start-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter') submitSearch() }}
                placeholder={locale === 'ar' ? 'ابحث عن المنتجات...' : 'Search products...'}
                className="h-11 w-full rounded-lg border border-white/10 bg-white/5 ps-10 pe-3 text-sm text-white placeholder:text-gray-500 focus:border-[#1d54b8]"
              />
            </div>
            <button type="button" onClick={submitSearch} disabled={!query.trim()} className="h-11 px-2 text-sm font-medium text-[#77a8ed] disabled:opacity-40">
              {locale === 'ar' ? 'بحث' : 'Search'}
            </button>
          </div>
          <div className="h-[calc(100%-64px)] overflow-y-auto px-4 py-4 pb-[calc(env(safe-area-inset-bottom)+16px)]">
            {!query.trim() && recentSearches.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-medium text-gray-300">{locale === 'ar' ? 'البحث الأخير' : 'Recent Searches'}</p>
                  <button onClick={() => { setRecentSearches([]); localStorage.removeItem('recentSearches') }} className="text-xs text-gray-500 hover:text-gray-300">
                    {locale === 'ar' ? 'مسح' : 'Clear'}
                  </button>
                </div>
                <div className="space-y-2">
                  {recentSearches.map((search, idx) => (
                    <button
                      key={idx}
                      onClick={() => { setQuery(search); saveRecentSearch(search); submitSearch() }}
                      className="w-full text-start px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm text-gray-300"
                    >
                      {search}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {!query.trim() && recentSearches.length === 0 && (
              <p className="text-sm text-gray-500">{locale === 'ar' ? 'ابحث بالاسم أو الماركة أو رمز المنتج.' : 'Search by name, brand, model, or SKU.'}</p>
            )}
            {searching && <p className="text-sm text-gray-400">Searching…</p>}
            {!searching && query.trim() && results.length === 0 && <p className="text-sm text-gray-400">{locale === 'ar' ? 'لا توجد نتائج مطابقة.' : `No products found for "${query}"`}</p>}
            {results.map((product) => (
              <Link key={product.id} href={`/store/product/${product.id}`} onClick={() => setSearchOpen(false)} className="mb-2 flex min-h-[72px] items-center gap-3 rounded-lg border border-white/5 bg-white/[0.035] p-3">
                {product.images?.[0] ? <img src={product.images[0]} alt="" className="h-12 w-12 rounded bg-white object-contain p-1" /> : <div className="h-12 w-12 rounded bg-white/5" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-white">{product.name}</p>
                  <p className="text-xs text-[#77a8ed]">{product.brand && product.brand !== 'Unknown' ? `${product.brand} · ` : ''}EGP {Number(product.price).toLocaleString()}</p>
                </div>
                <ChevronRight className={`h-4 w-4 shrink-0 text-gray-500 ${isRTL ? 'rotate-180' : ''}`} />
              </Link>
            ))}
          </div>
        </div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-[65] border-t border-white/10 bg-[#020919]/98 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl" aria-label="Mobile quick navigation">
        <div className="grid h-16 grid-cols-5">
          {[
            { label: locale === 'ar' ? 'الرئيسية' : 'Home', href: '/', icon: Home },
            { label: locale === 'ar' ? 'المتجر' : 'Store', href: '/store', icon: ShoppingBag },
            { label: locale === 'ar' ? 'الفئات' : 'Categories', href: '/store/categories', icon: Grid2X2 },
            { label: locale === 'ar' ? 'السلة' : 'Cart', href: '/store/cart', icon: ShoppingCart },
          ].map((item) => {
            const active = isActive(item.href)
            const Icon = item.icon
            return (
              <Link key={item.href} href={item.href} aria-current={active ? 'page' : undefined} className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] ${active ? 'text-[#77a8ed]' : 'text-gray-400'}`}>
                {active && <span className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-[#1d54b8]" />}
                <span className="relative">
                  <Icon className="h-5 w-5" />
                  {item.href === '/store/cart' && totalItems > 0 && <span className="absolute -end-3 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1d54b8] px-1 text-[9px] text-white">{totalItems > 99 ? '99+' : totalItems}</span>}
                </span>
                {item.label}
              </Link>
            )
          })}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-drawer"
            className="flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] text-gray-400"
          >
            <Menu className="h-5 w-5" />
            {locale === 'ar' ? 'المزيد' : 'More'}
          </button>
        </div>
      </nav>
    </div>
  )
}
