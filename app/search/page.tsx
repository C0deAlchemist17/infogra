'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Search, ArrowRight, X } from 'lucide-react'
import { Input } from '@/components/ui/input'

const staticPages = [
  { title: 'About Us', href: '/about', description: 'Learn about INFOGRA and our mission' },
  { title: 'Services', href: '/services', description: 'Web development, design, AI, and more' },
  { title: 'Projects', href: '/projects', description: 'View our portfolio of work' },
  { title: 'Store', href: '/store', description: 'Premium technology products' },
  { title: 'Blog', href: '/blog', description: 'Latest insights and articles' },
  { title: 'Contact', href: '/contact', description: 'Get in touch with our team' },
  { title: 'FAQ', href: '/faq', description: 'Frequently asked questions' },
  { title: 'PC Builder', href: '/store/pc-builder', description: 'Build your custom PC' },
]

function SearchContent() {
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  const [query, setQuery] = useState(initialQuery)
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      setProducts([])
      setLoading(false)
      return
    }
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      setLoading(true)
      try {
        const response = await fetch(`/api/store/products?search=${encodeURIComponent(trimmed)}&limit=24&page=1`, { signal: controller.signal })
        if (!response.ok) throw new Error('Search failed')
        const data = await response.json()
        setProducts(data.products || [])
      } catch (error) {
        if ((error as Error).name !== 'AbortError') setProducts([])
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 220)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  const q = query.toLowerCase()
  const pages = staticPages.filter(
    (page) => page.title.toLowerCase().includes(q) || page.description.toLowerCase().includes(q)
  )
  const results = { pages, products }

  const hasResults = results.pages.length > 0 || results.products.length > 0

  return (
    <div className="min-h-screen bg-background-primary">
      <section className="relative pt-32 pb-8 px-6 md:px-8">
        <div className="container mx-auto max-w-3xl">
          <h1 className="text-h2-sm md:text-h1-sm font-bold text-text-primary mb-8 text-center">Search</h1>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-tertiary" />
            <Input
              type="search"
              value={query}
              onChange={(e) => {
                const nextQuery = e.target.value
                setQuery(nextQuery)
                const nextUrl = new URL(window.location.href)
                if (nextQuery.trim()) nextUrl.searchParams.set('q', nextQuery)
                else nextUrl.searchParams.delete('q')
                window.history.replaceState({}, '', `${nextUrl.pathname}${nextUrl.search}`)
              }}
              placeholder="Search pages, products, services..."
              className="pl-12 h-14 text-body"
              autoFocus
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  const nextUrl = new URL(window.location.href)
                  nextUrl.searchParams.delete('q')
                  window.history.replaceState({}, '', `${nextUrl.pathname}`)
                }}
                className="absolute inset-inline-end-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400"
                aria-label="Clear search"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="py-8 px-6 md:px-8">
        <div className="container mx-auto max-w-3xl">
          {loading && query.trim() && (
            <p role="status" className="text-body text-text-secondary text-center py-12">جاري البحث...</p>
          )}
          {query.trim() && !loading && !hasResults && (
            <p className="text-body text-text-secondary text-center py-12">
              No results found for &quot;{query}&quot;
            </p>
          )}

          {results.pages.length > 0 && (
            <div className="mb-12">
              <h2 className="text-h4 font-semibold text-text-primary mb-4">Pages</h2>
              <div className="space-y-3">
                {results.pages.map((page) => (
                  <Link key={page.href} href={page.href} className="block card-premium rounded-xl p-4 group">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-body font-semibold text-text-primary group-hover:text-accent-primary transition-colors">{page.title}</h3>
                        <p className="text-small text-text-secondary">{page.description}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-text-tertiary group-hover:text-accent-primary transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.products.length > 0 && (
            <div>
              <h2 className="text-h4 font-semibold text-text-primary mb-4">Products</h2>
              <div className="space-y-3">
                {results.products.map((product) => (
                  <Link key={product.id} href={`/store/product/${product.slug}`} className="block card-premium rounded-xl p-4 group">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-body font-semibold text-text-primary group-hover:text-accent-primary transition-colors">{product.name}</h3>
                        <p className="text-small text-text-secondary">{product.brand} · EGP {product.price.toLocaleString('en-EG')}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-text-tertiary group-hover:text-accent-primary transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background-primary flex items-center justify-center">Loading...</div>}>
      <SearchContent />
    </Suspense>
  )
}
