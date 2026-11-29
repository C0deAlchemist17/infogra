'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, LoaderCircle, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/providers/LanguageProvider'
import type { Product } from '@/types/store'

const FEATURED_CATEGORIES = ['laptops', 'graphics-cards', 'phones', 'monitors', 'speakers', 'security-systems']

type StoreProductResponse = {
  products: Product[]
}

export default function FeaturedProducts() {
  const { locale, isRTL } = useLanguage()
  const reducedMotion = useReducedMotion()
  const trackRef = useRef<HTMLDivElement>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [retry, setRetry] = useState(0)
  const ar = locale === 'ar'

  useEffect(() => {
    const controller = new AbortController()

    async function loadFeaturedProducts() {
      setLoading(true)
      setHasError(false)

      try {
        const lists = await Promise.all(FEATURED_CATEGORIES.map(async (category) => {
          const params = new URLSearchParams({
            category,
            inStock: 'true',
            sort: 'price-high',
            page: '1',
            limit: '1',
          })
          const response = await fetch(`/api/store/products?${params}`, { signal: controller.signal })
          if (!response.ok) throw new Error(`Featured ${category} request failed: HTTP ${response.status}`)
          const result = await response.json() as StoreProductResponse
          return result.products || []
        }))

        const uniqueProducts = new Map<string, Product>()
        for (const product of lists.flat()) {
          if (product.id && product.stock > 0) uniqueProducts.set(product.id, product)
        }
        setProducts(Array.from(uniqueProducts.values()))
      } catch (error) {
        if (controller.signal.aborted) return
        console.error('Unable to load featured store products', error)
        setHasError(true)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void loadFeaturedProducts()
    return () => controller.abort()
  }, [retry])

  const scrollTrack = (direction: -1 | 1) => {
    const track = trackRef.current
    if (!track) return
    const firstCard = track.querySelector<HTMLElement>('[data-featured-card]')
    track.scrollBy({ left: direction * ((firstCard?.offsetWidth || track.clientWidth) + 16), behavior: 'smooth' })
  }

  return (
    <section className="relative overflow-hidden py-20 sm:py-28" aria-labelledby="featured-products-title">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-20 h-72 w-72 rounded-full bg-accent-primary/10 blur-[110px]" />
        <div className="absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-accent-highlight/10 blur-[110px]" />
      </div>

      <div className="container relative mx-auto px-4 sm:px-8">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5 sm:mb-12">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent-primary/25 bg-accent-primary/10 px-4 py-2 text-sm text-accent-highlight">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{ar ? 'مختارة من المتجر' : 'Handpicked from the store'}</span>
            </div>
            <h2 id="featured-products-title" className="text-3xl font-bold text-text-primary sm:text-4xl">
              {ar ? 'اختيارات مميزة' : 'Featured Products'}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-text-secondary sm:text-lg">
              {ar ? 'اكتشف منتجات متوفرة الآن من مجموعاتنا الأكثر طلباً.' : 'Explore in-stock picks from some of our most popular collections.'}
            </p>
          </div>

          <div className="flex items-center gap-2" dir="ltr">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-text-primary transition hover:border-accent-primary/60 hover:bg-accent-primary/15"
              aria-label={ar ? 'المنتجات السابقة' : 'Previous products'}
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-text-primary transition hover:border-accent-primary/60 hover:bg-accent-primary/15"
              aria-label={ar ? 'المنتجات التالية' : 'Next products'}
            >
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center text-accent-highlight" role="status">
            <LoaderCircle className="h-7 w-7 animate-spin" aria-hidden="true" />
            <span className="sr-only">{ar ? 'جارٍ تحميل المنتجات المميزة' : 'Loading featured products'}</span>
          </div>
        ) : hasError ? (
          <div className="rounded-2xl border border-red-400/20 bg-red-400/5 p-8 text-center" role="alert">
            <p className="text-text-primary">{ar ? 'تعذر تحميل المنتجات المميزة.' : 'Featured products could not be loaded.'}</p>
            <button type="button" onClick={() => setRetry((value) => value + 1)} className="mt-3 text-sm font-semibold text-accent-highlight underline underline-offset-4">
              {ar ? 'إعادة المحاولة' : 'Try again'}
            </button>
          </div>
        ) : products.length === 0 ? (
          <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center text-text-secondary">
            {ar ? 'لا توجد منتجات مميزة متاحة حالياً.' : 'There are no featured products available right now.'}
          </p>
        ) : (
          <div
            ref={trackRef}
            dir="ltr"
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-6 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label={ar ? 'منتجات مميزة قابلة للتمرير' : 'Scrollable featured products'}
          >
            {products.map((product, index) => (
              <motion.article
                key={product.id}
                data-featured-card
                dir={isRTL ? 'rtl' : 'ltr'}
                className="group relative w-[82vw] max-w-[340px] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] sm:max-w-none lg:w-[calc((100%-2rem)/3)] 2xl:w-[calc((100%-3rem)/4)]"
                animate={reducedMotion ? undefined : { y: [0, -7, 0] }}
                transition={reducedMotion ? undefined : { duration: 4 + (index % 3) * 0.4, repeat: Infinity, ease: 'easeInOut', delay: index * 0.12 }}
              >
                <div className="h-full overflow-hidden rounded-3xl border border-white/10 bg-[#0c1525]/90 shadow-[0_20px_70px_rgba(0,0,0,0.28)] transition duration-300 group-hover:-translate-y-1 group-hover:border-accent-primary/40 group-hover:shadow-[0_28px_90px_rgba(29,84,184,0.2)]">
                  <Link href={`/store/product/${encodeURIComponent(product.id)}`} className="block">
                    <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-white to-slate-100 p-6">
                      {product.images?.[0] ? (
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          fill
                          sizes="(max-width: 640px) 82vw, (max-width: 1024px) 45vw, 320px"
                          className="object-contain p-5 transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-5xl" aria-hidden="true">✨</div>
                      )}
                      <span className="absolute start-4 top-4 rounded-full border border-accent-primary/20 bg-[#081326]/90 px-3 py-1 text-xs font-semibold text-accent-highlight">
                        {ar ? 'مميز' : 'Featured'}
                      </span>
                    </div>
                  </Link>

                  <div className="p-5 sm:p-6">
                    <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-accent-highlight">
                      {product.brand || (ar ? 'اختيار المتجر' : 'Store pick')}
                    </p>
                    <Link href={`/store/product/${encodeURIComponent(product.id)}`} className="block">
                      <h3 className="line-clamp-2 min-h-12 text-base font-semibold leading-6 text-text-primary transition-colors group-hover:text-accent-highlight">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="mt-4 text-lg font-bold text-white" dir="ltr">
                      EGP {Number(product.price).toLocaleString('en-US')}
                    </p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        <div className="mt-5 flex justify-center">
          <Button asChild size="lg" className="min-h-12 rounded-full px-8">
            <Link href="/store">{ar ? 'تسوق كل المنتجات' : 'Browse the full store'}</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
