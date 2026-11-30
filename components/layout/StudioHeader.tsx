'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useCustomCursor } from '@/hooks/useCustomCursor'
import { Menu, X, Phone, ArrowRight, ChevronDown, Search, Globe, ShoppingBag, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { mainNavigation, siteConfig } from '@/lib/navigation'
import { useLanguage } from '@/providers/LanguageProvider'
import { t } from '@/lib/translations'
import { cn } from '@/lib/utils'
import { useCart } from '@/lib/store/cart-context'
import { useWishlist } from '@/lib/store/wishlist-context'
import MobileNavigation from '@/components/layout/MobileNavigation'

const StudioHeader = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false)
  const [navSearch, setNavSearch] = useState('')
  const pathname = usePathname()
  const router = useRouter()
  const { cursorRef, addHoverEffect, removeHoverEffect } = useCustomCursor()
  const { locale, toggleLocale, isRTL } = useLanguage()
  const { totalItems } = useCart()
  const { totalItems: wishlistCount } = useWishlist()

  const navLabel = (name: string): string => {
    const key: Record<string, string> = {
      'Home': 'nav.home',
      'Store': 'nav.store',
      'Services': 'nav.services',
      'Work': 'nav.work',
      'About': 'nav.about',
      'Contact': 'nav.contact',
      'Search': 'nav.search',
      'Build PC': 'nav.buildpc',
      'App': 'nav.app',
      'Academy': 'nav.academy',
      'Web Development': 'services.web',
      'Mobile Apps': 'services.mobile',
      'UI/UX Design': 'services.uiux',
      'Branding': 'services.branding',
      'AI Solutions': 'services.ai',
      'Cloud Services': 'services.cloud',
    }
    const tk = key[name]
    return tk ? t(locale, tk as any) : name
  }

  const serviceDesc = (name: string): string => {
    const key: Record<string, string> = {
      'Web Development': 'services.webDev',
      'Mobile Apps': 'services.mobileApps',
      'UI/UX Design': 'services.design',
      'Branding': 'services.branding',
      'AI Solutions': 'services.aiSolutions',
      'Cloud Services': 'services.cloudServices',
    }
    const tk = key[name]
    return tk ? t(locale, tk as any) : name
  }

  useEffect(() => {
    if (typeof window === 'undefined') return
    const handleScroll = () => setIsScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setIsMobileMenuOpen(false)
    setIsMegaMenuOpen(false)
  }, [pathname])

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    if (href.startsWith('#')) return false
    return pathname.startsWith(href)
  }

  const handleHashNav = (href: string) => {
    if (pathname !== '/') {
      router.push('/' + href)
    } else {
      if (typeof window !== 'undefined') {
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }

  return (
    <>
      <MobileNavigation />
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background-primary/95 backdrop-blur-xl z-50 xl:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ x: isRTL ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRTL ? '-100%' : '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 200 }}
              className={`absolute top-0 h-full w-full max-w-sm glass-strong shadow-2xl border-border-medium ${isRTL ? 'left-0 border-r' : 'right-0 border-l'}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col h-full">
                <div className="flex justify-between items-center p-4 border-b border-border-subtle flex-shrink-0">
                  <h2 className="text-display font-bold text-text-primary">{locale === 'ar' ? 'القائمة' : 'Menu'}</h2>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 rounded-lg hover:bg-background-tertiary" aria-label="Close menu">
                    <X className="w-6 h-6 text-text-primary" />
                  </button>
                </div>
                <nav className="flex-1 overflow-y-auto p-4 space-y-2" aria-label="Mobile navigation">
                  {mainNavigation.map((item) =>
                    item.href.startsWith('#') ? (
                      <button key={item.name} onClick={() => { handleHashNav(item.href); setIsMobileMenuOpen(false) }}
                        className={`block w-full px-4 py-3 rounded-lg text-body-lg text-text-secondary hover:bg-background-tertiary hover:text-text-primary ${isRTL ? 'text-right' : 'text-left'}`}>
                        {navLabel(item.name)}
                      </button>
                    ) : (
                      <Link key={item.name} href={item.href}
                        className={cn(`block w-full px-4 py-3 rounded-lg transition-all ${isRTL ? 'text-right' : 'text-left'}`,
                          isActive(item.href) ? 'bg-accent-primary text-white' : 'text-text-secondary hover:bg-background-tertiary hover:text-text-primary')}>
                        {navLabel(item.name)}
                      </Link>
                    )
                  )}
                  <Link href="/search" className={`block w-full px-4 py-3 rounded-lg text-body-lg text-text-secondary hover:bg-background-tertiary hover:text-text-primary ${isRTL ? 'text-right' : 'text-left'}`}>{navLabel('Search')}</Link>
                </nav>
                <div className="p-4 border-t border-border-subtle space-y-3 flex-shrink-0">
                  {/* Language Toggle in Mobile Menu */}
                  <button
                    onClick={() => { toggleLocale(); setIsMobileMenuOpen(false) }}
                    className="flex items-center gap-2 w-full px-4 py-3 rounded-lg text-body-lg text-text-secondary hover:bg-background-tertiary hover:text-text-primary transition-all"
                  >
                    <Globe className="w-6 h-6" />
                    <span>{locale === 'ar' ? 'English' : 'العربية'}</span>
                  </button>
                  <Button asChild size="default" className="w-full">
                    <Link href="/contact">{locale === 'ar' ? 'ابدأ مشروعك' : 'Start Your Project'} <ArrowRight className={`w-5 h-5 ${isRTL ? 'mr-2 rotate-180' : 'ml-2'}`} /></Link>
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isMegaMenuOpen && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed inset-x-0 top-12 z-40 hidden xl:block">
            <div className="glass-strong border-t border-border-subtle shadow-large">
              <div className="w-full px-4 py-4 sm:px-6 xl:px-10 2xl:px-16">
                <div className="grid grid-cols-3 gap-4">
                  {mainNavigation.find(n => n.hasDropdown)?.children?.map((service, index) => (
                    <motion.div key={service.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
                      <Link href={service.href} className="block p-3 rounded-lg hover:bg-background-tertiary transition-all group"
                        onMouseEnter={addHoverEffect} onMouseLeave={removeHoverEffect}>
                        <h3 className="text-body font-semibold text-text-primary mb-1 group-hover:text-accent-primary transition-colors">{navLabel(service.name)}</h3>
                        <p className="text-caption text-text-secondary">{serviceDesc(service.name)}</p>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.header
        className={cn('fixed inset-x-0 top-0 z-30 hidden xl:block transition-all duration-400', isScrolled ? 'glass py-2.5' : 'bg-transparent py-3.5')}
        initial={{ y: -100 }} animate={{ y: 0 }} transition={{ type: 'spring', damping: 30, stiffness: 200 }}
        role="banner"
      >
        <div className="mx-auto w-full px-3 sm:px-5 xl:px-10 2xl:px-16">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-h1 font-bold gradient-text" aria-label="INFOGRA Home">INFOGRA</Link>

            <nav className="hidden min-w-0 flex-1 items-center justify-center gap-0 xl:flex 2xl:gap-1" aria-label="Main navigation">
              {mainNavigation.map((item) => (
                <div key={item.name} className="relative"
                  onMouseEnter={() => item.hasDropdown && setIsMegaMenuOpen(true)}
                  onMouseLeave={() => item.hasDropdown && setIsMegaMenuOpen(false)}>
                  {item.href.startsWith('#') ? (
                    <button onClick={() => handleHashNav(item.href)} onMouseEnter={addHoverEffect} onMouseLeave={removeHoverEffect}
                      className="px-1.5 py-1.5 text-body text-text-secondary hover:text-text-primary transition-colors 2xl:px-2">{navLabel(item.name)}</button>
                  ) : (
                    <Link href={item.href} onMouseEnter={addHoverEffect} onMouseLeave={removeHoverEffect}
                      className={cn('relative px-1.5 py-1.5 transition-colors inline-flex items-center gap-0.5 2xl:px-2',
                        isActive(item.href) ? 'text-accent-primary' : 'text-text-secondary hover:text-text-primary')}>
                      {item.name === 'Store' && <ShoppingBag className="w-4 h-4" />}
                      {navLabel(item.name)}
                      {item.hasDropdown && <ChevronDown className="w-4 h-4" />}
                      <span className={cn('absolute bottom-0 left-0 right-0 h-0.5 bg-accent-primary transition-opacity', isActive(item.href) ? 'opacity-100' : 'opacity-0')} />
                    </Link>
                  )}
                </div>
              ))}
              <Link href="/store/wishlist" className="relative px-1.5 py-1.5" onMouseEnter={addHoverEffect} onMouseLeave={removeHoverEffect}>
                <Heart className="w-4 h-4 text-text-secondary hover:text-text-primary" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent-primary text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <Link href="/store/cart" className="relative px-1.5 py-1.5" onMouseEnter={addHoverEffect} onMouseLeave={removeHoverEffect}>
                <ShoppingBag className="w-4 h-4 text-text-secondary hover:text-text-primary" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent-primary text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </Link>
            </nav>

            <div className="hidden shrink-0 items-center gap-1 xl:flex 2xl:gap-2">
              {/* Language Switcher Button */}
              <motion.button
                onClick={toggleLocale}
                onMouseEnter={addHoverEffect}
                onMouseLeave={removeHoverEffect}
                className="relative flex items-center gap-1.5 px-2 py-1 rounded-lg border border-border-subtle hover:border-accent-primary/50 bg-background-primary/50 hover:bg-accent-primary/10 text-text-secondary hover:text-accent-primary transition-all duration-300 group"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                aria-label={locale === 'en' ? 'Switch to Arabic' : 'التبديل إلى الإنجليزية'}
              >
                <Globe className="w-4 h-4" />
                <span className="text-body-sm font-medium">{locale === 'en' ? 'AR' : 'EN'}</span>
                <motion.div
                  className="absolute inset-0 rounded-lg bg-accent-primary/5"
                  initial={false}
                  animate={{ opacity: isRTL ? 0.5 : 0 }}
                  transition={{ duration: 0.3 }}
                />
              </motion.button>

              <form
                role="search"
                aria-label={locale === 'en' ? 'Search products' : 'البحث عن المنتجات'}
                onSubmit={(event) => {
                  event.preventDefault()
                  const query = navSearch.trim()
                  if (query) {
                    setNavSearch('')
                    router.push(`/store?search=${encodeURIComponent(query)}`)
                  }
                }}
                className="flex h-9 w-28 items-center gap-2 rounded-lg border border-border-subtle bg-background-primary/50 px-2.5 focus-within:border-accent-primary/60 2xl:w-44"
              >
                <Search className="h-4 w-4 shrink-0 text-text-tertiary" aria-hidden="true" />
                <input
                  type="search"
                  value={navSearch}
                  onChange={(event) => setNavSearch(event.target.value)}
                  placeholder={locale === 'en' ? 'Search products' : 'ابحث عن المنتجات'}
                  aria-label={locale === 'en' ? 'Search products' : 'البحث عن المنتجات'}
                  className="min-w-0 flex-1 bg-transparent text-xs text-text-primary outline-none placeholder:text-text-tertiary"
                />
              </form>
              <Button asChild variant="outline" size="sm" className="border-accent-primary text-accent-primary text-body-sm px-2 py-2 2xl:px-4">
                <a href={`tel:${siteConfig.phone.replace(/\s/g, '')}`}><Phone className="w-4 h-4 ltr:mr-2 rtl:ml-2" /><span className="hidden xl:inline">{siteConfig.phone}</span><span className="xl:hidden">{locale === 'en' ? 'Call' : 'اتصل'}</span></a>
              </Button>
              <Button asChild size="sm" variant="premium" className="text-body-sm px-2 py-2 2xl:px-4">
                <Link href="/contact">{locale === 'en' ? 'Get Started' : 'ابدأ مشروعك'} <ArrowRight className={`w-4 h-4 ${isRTL ? 'mr-1.5 rotate-180' : 'ml-1.5'}`} /></Link>
              </Button>
            </div>

            <button onClick={() => setIsMobileMenuOpen(true)} className="xl:hidden p-1.5 rounded-lg text-text-primary hover:bg-background-tertiary" aria-label="Open menu">
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.header>

      <div ref={cursorRef} className="custom-cursor hidden md:block" />
    </>
  )
}

export default StudioHeader
