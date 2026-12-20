'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Check, ChevronDown, ChevronLeft, ChevronRight, Filter, Heart, Package, Search, X } from 'lucide-react'
import { useWishlist } from '@/lib/store/wishlist-context'
import { useLanguage } from '@/providers/LanguageProvider'

export type StoreDepartment = 'computers' | 'laptops' | 'mobile'

const DEPARTMENTS: { id: StoreDepartment; en: string; ar: string; descEn: string; descAr: string }[] = [
  { id: 'computers', en: 'Computers', ar: 'كمبيوتر', descEn: 'Desktops, PCs, components, monitors, storage and networking', descAr: 'أجهزة مكتبية ومكونات وشاشات وتخزين وشبكات' },
  { id: 'laptops', en: 'Laptops', ar: 'لابتوبات', descEn: 'New and used laptops plus laptop parts and accessories', descAr: 'لابتوبات جديدة ومستعملة وقطع غيار وإكسسوارات' },
  { id: 'mobile', en: 'Mobile', ar: 'موبايل', descEn: 'Phones, tablets, smartwatches and mobile accessories', descAr: 'موبايلات وتابلت وساعات وإكسسوارات موبايل' },
]

const CATEGORY_LABELS: Record<string, string> = {
  all: 'All',
  accessories: 'Accessories',
  keyboards: 'Keyboards',
  headsets: 'Headsets',
  cases: 'Cases',
  'routers-networking': 'Networking',
  monitors: 'Monitors',
  mice: 'Mice',
  ram: 'RAM',
  'power-supplies': 'Power Supplies',
  'graphics-cards': 'Graphics Cards',
  motherboards: 'Motherboards',
  processors: 'Processors',
  laptops: 'Laptops',
  printers: 'Printers',
  storage: 'Storage',
  desktops: 'Desktops',
  speakers: 'Speakers',
  phones: 'Phones & Tablets',
  'security-systems': 'Security & Surveillance',
  'home-appliances': 'Home Appliances',
  'spare-parts': 'Spare Parts',
}

const CATEGORY_LABELS_AR: Record<string, string> = {
  all: 'الكل',
  accessories: 'إكسسوارات',
  keyboards: 'كيبورد',
  headsets: 'سماعات',
  cases: 'كيسات',
  'routers-networking': 'شبكات',
  monitors: 'شاشات',
  mice: 'ماوس',
  ram: 'رامات',
  'power-supplies': 'باور سبلاي',
  'graphics-cards': 'كروت شاشة',
  motherboards: 'ماذربورد',
  processors: 'معالجات',
  laptops: 'لابتوبات',
  printers: 'طابعات',
  storage: 'تخزين',
  desktops: 'كمبيوتر مكتبي',
  speakers: 'مكبرات صوت',
  phones: 'موبايلات وتابلت',
  'security-systems': 'أنظمة المراقبة والأمان',
  'home-appliances': 'أجهزة منزلية',
  'spare-parts': 'قطع غيار',
}

const CONDITION_LABELS_AR: Record<string, string> = {
  new: 'جديد',
  used: 'مستعمل',
  refurbished: 'مجدد',
  'open box': 'مفتوح الصندوق',
}

const CONDITION_LABELS_EN: Record<string, string> = {
  new: 'New',
  used: 'Used',
  refurbished: 'Refurbished',
  'open box': 'Open Box',
}

export default function StoreBrowser({ department }: { department?: StoreDepartment }) {
  return <Store department={department} />
}

function Store({ department }: { department?: StoreDepartment }) {
  const pathname = usePathname()
  const [products, setProducts] = useState<any[]>([])
  const [totalProducts, setTotalProducts] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [urlStateReady, setUrlStateReady] = useState(false)
  const [selectedBrands, setSelectedBrands] = useState<string[]>([])
  const [selectedConditions, setSelectedConditions] = useState<string[]>([])
  const [selectedSpecs, setSelectedSpecs] = useState<Record<string, string[]>>({})
  const [selectedRanges, setSelectedRanges] = useState<Record<string, { min: string; max: string }>>({})
  const [selectedAccessoryTypes, setSelectedAccessoryTypes] = useState<string[]>([])
  const [priceRange, setPriceRange] = useState<{ min: number; max: number | null }>({ min: 0, max: null })
  const [sortBy, setSortBy] = useState('default')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [loading, setLoading] = useState(true)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [facets, setFacets] = useState<any>(null)
  const [brandSearch, setBrandSearch] = useState('')
  const [showAllBrands, setShowAllBrands] = useState(false)
  const [expandedSpecGroups, setExpandedSpecGroups] = useState<Record<string, boolean>>({})
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const requestRef = useRef<AbortController | null>(null)
  const gridRef = useRef<HTMLDivElement | null>(null)
  const pendingScrollRef = useRef(false)
  const { locale } = useLanguage()
  const { isInWishlist, addItem: addToWishlist, removeItem: removeFromWishlist } = useWishlist()
  const ar = locale === 'ar'
  const catLabel = (category: string) => ar ? (CATEGORY_LABELS_AR[category] || category) : (CATEGORY_LABELS[category] || category)
  const fmtPrice = (n: number) => `${ar ? 'ج.م' : 'EGP'} ${n.toLocaleString(ar ? 'ar-EG' : 'en-US')}`
  const condLabel = (condition: string) => {
    const key = (condition || '').toLowerCase()
    if (ar) return CONDITION_LABELS_AR[key] || condition
    return CONDITION_LABELS_EN[key] || (condition ? condition.charAt(0).toUpperCase() + condition.slice(1) : condition)
  }
  const dept = DEPARTMENTS.find((d) => d.id === department)
  const basePath = department
    ? `/store/${department}`
    : pathname?.startsWith('/store/used')
      ? '/store/used'
      : pathname?.startsWith('/store/speakers')
        ? '/store/speakers'
        : pathname?.startsWith('/store/security-systems')
          ? '/store/security-systems'
          : '/store'

  const goToPage = (page: number) => {
    pendingScrollRef.current = true
    setCurrentPage(page)
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery)
      setCurrentPage(1)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchQuery])

  useEffect(() => {
    if (!mobileFiltersOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileFiltersOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [mobileFiltersOpen])

  useEffect(() => {
    const parseUrl = () => {
      const params = new URLSearchParams(window.location.search)
      const urlCategories = params.getAll('category')
      const legacyCategory = params.get('category')
      const parsedCategories = Array.from(new Set(urlCategories.length > 0
        ? urlCategories
        : legacyCategory && legacyCategory !== 'all'
          ? [legacyCategory]
          : []))
      setSelectedCategories(parsedCategories)
      setSelectedCategory(parsedCategories.length === 1 ? parsedCategories[0] : 'all')
      setUrlStateReady(true)
      setSelectedBrands(params.getAll('brand'))
      setSelectedConditions(params.getAll('condition'))
      setSelectedAccessoryTypes(params.getAll('accessoryType'))
      setSearchQuery(params.get('search') || '')
      setDebouncedSearch(params.get('search') || '')
      const maxPriceParam = params.get('maxPrice')
      const parsedMaxPrice = maxPriceParam === null ? null : Number(maxPriceParam)
      setPriceRange({
        min: Math.max(0, Number(params.get('minPrice') || 0)),
        max: parsedMaxPrice !== null && Number.isFinite(parsedMaxPrice) ? Math.max(0, parsedMaxPrice) : null,
      })
      setSortBy(params.get('sort') || 'default')
      setInStockOnly(params.get('inStock') === 'true')
      setCurrentPage(Math.max(1, Number(params.get('page') || 1)))
      const specs: Record<string, string[]> = {}
      params.getAll('facet').forEach((entry) => {
        const split = entry.indexOf(':')
        if (split < 1) return
        const key = entry.slice(0, split)
        const value = entry.slice(split + 1)
        specs[key] = [...(specs[key] || []), value]
      })
      setSelectedSpecs(specs)
      const ranges: Record<string, { min: string; max: string }> = {}
      params.getAll('range').forEach((entry) => {
        const split = entry.indexOf(':')
        if (split < 1) return
        const key = entry.slice(0, split)
        const [min = '', max = ''] = entry.slice(split + 1).split(':')
        ranges[key] = { min, max }
      })
      setSelectedRanges(ranges)
    }
    parseUrl()
    window.addEventListener('popstate', parseUrl)
    return () => window.removeEventListener('popstate', parseUrl)
  }, [])

  useEffect(() => {
    if (!urlStateReady) return
    const params = new URLSearchParams()
    if (selectedCategories.length > 0) {
      selectedCategories.forEach((category) => params.append('category', category))
    }
    selectedBrands.forEach((brand) => params.append('brand', brand))
    selectedConditions.forEach((condition) => params.append('condition', condition))
    selectedAccessoryTypes.forEach((type) => params.append('accessoryType', type))
    if (debouncedSearch) params.set('search', debouncedSearch)
    if (priceRange.min > 0) params.set('minPrice', String(priceRange.min))
    if (priceRange.max !== null) params.set('maxPrice', String(priceRange.max))
    if (inStockOnly) params.set('inStock', 'true')
    if (sortBy !== 'default') params.set('sort', sortBy)
    if (currentPage > 1) params.set('page', String(currentPage))
    Object.entries(selectedSpecs).forEach(([key, values]) => values.forEach((value) => params.append('facet', `${key}:${value}`)))
    Object.entries(selectedRanges).forEach(([key, range]) => {
      if (range.min !== '' || range.max !== '') params.append('range', `${key}:${range.min}:${range.max}`)
    })
    const query = params.toString()
    window.history.replaceState({}, '', query ? `${basePath}?${query}` : basePath)
  }, [urlStateReady, selectedCategories, selectedCategory, selectedBrands, selectedConditions, selectedAccessoryTypes, debouncedSearch, priceRange, inStockOnly, sortBy, currentPage, selectedSpecs, selectedRanges, basePath])

  useEffect(() => {
    if (!urlStateReady) return
    requestRef.current?.abort()
    const controller = new AbortController()
    requestRef.current = controller
    setLoading(true)
    const params = new URLSearchParams({
      page: String(currentPage),
      limit: '24',
      category: selectedCategories.length === 1 ? selectedCategories[0] : 'all',
      minPrice: String(priceRange.min),
      sort: sortBy,
      inStock: String(inStockOnly),
    })
    if (department) params.set('department', department)
    if (priceRange.max !== null) params.set('maxPrice', String(priceRange.max))
    if (debouncedSearch) params.set('search', debouncedSearch)
    selectedBrands.forEach((brand) => params.append('brand', brand))
    selectedConditions.forEach((condition) => params.append('condition', condition))
    selectedAccessoryTypes.forEach((type) => params.append('accessoryType', type))
    selectedCategories.forEach((category) => params.append('category', category))
    Object.entries(selectedSpecs).forEach(([key, values]) => values.forEach((value) => params.append('facet', `${key}:${value}`)))
    Object.entries(selectedRanges).forEach(([key, range]) => {
      if (range.min !== '' || range.max !== '') params.append('range', `${key}:${range.min}:${range.max}`)
    })

    fetch(`/api/store/products?${params}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Product request failed (${response.status})`)
        return response.json()
      })
      .then((data) => {
        setProducts(data.products || [])
        setTotalProducts(data.pagination?.total || 0)
        setTotalPages(data.pagination?.totalPages || 1)
        setFacets(data.facets || null)
        if (data.pagination?.page && data.pagination.page !== currentPage) setCurrentPage(data.pagination.page)
        if (pendingScrollRef.current) {
          pendingScrollRef.current = false
          // Wait for the new grid to render, then scroll the first product
          // into view below the sticky header.
          window.setTimeout(() => {
            const el = gridRef.current
            if (!el) return
            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
            el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
          }, 60)
        }
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          console.error('Failed to load products:', error)
          setProducts([])
          setTotalProducts(0)
          setTotalPages(1)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [urlStateReady, currentPage, selectedCategories, selectedCategory, selectedBrands, selectedConditions, selectedAccessoryTypes, selectedSpecs, selectedRanges, priceRange, sortBy, inStockOnly, debouncedSearch, department])

  const hasActiveFilters = selectedCategories.length > 0 || selectedAccessoryTypes.length > 0 || selectedBrands.length > 0 || selectedConditions.length > 0 || searchQuery ||
    priceRange.min > 0 || priceRange.max !== null || inStockOnly || Object.values(selectedSpecs).some((values) => values.length > 0) ||
    Object.values(selectedRanges).some((range) => range.min !== '' || range.max !== '')

  const clearFilters = () => {
    setSelectedCategory('all')
    setSelectedCategories([])
    setSelectedAccessoryTypes([])
    setSelectedBrands([])
    setSelectedConditions([])
    setSelectedSpecs({})
    setSelectedRanges({})
    setPriceRange({ min: 0, max: null })
    setSearchQuery('')
    setDebouncedSearch('')
    setSortBy('default')
    setInStockOnly(false)
    setCurrentPage(1)
  }

  const toggleBrand = (brand: string) => {
    setCurrentPage(1)
    setSelectedBrands((previous) => previous.includes(brand) ? previous.filter((item) => item !== brand) : [...previous, brand])
  }

  const toggleSpec = (key: string, value: string) => {
    setCurrentPage(1)
    setSelectedSpecs((previous) => {
      const values = previous[key] || []
      const nextValues = values.includes(value) ? values.filter((item) => item !== value) : [...values, value]
      const next = { ...previous, [key]: nextValues }
      if (nextValues.length === 0) delete next[key]
      return next
    })
  }

  const setRangeBound = (key: string, field: 'min' | 'max', value: string) => {
    setCurrentPage(1)
    setSelectedRanges((previous) => {
      const next = { ...previous, [key]: { min: previous[key]?.min ?? '', max: previous[key]?.max ?? '', [field]: value } }
      if (next[key].min === '' && next[key].max === '') delete next[key]
      return next
    })
  }

  const clearRange = (key: string) => {
    setCurrentPage(1)
    setSelectedRanges((previous) => {
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  const handleWishlistToggle = (event: React.MouseEvent, product: any) => {
    event.preventDefault()
    event.stopPropagation()
    if (isInWishlist(product.id)) removeFromWishlist(product.id)
    else addToWishlist({ productId: product.id, name: product.name, price: product.price, image: product.images?.[0] || '', sku: product.sku || '' })
  }

  const categoryOptions = useMemo(() => facets?.categories || [], [facets])

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Category Filter - First and most prominent */}
      <section className="border-b border-white/10 pb-6">
        <h3 className="text-base font-semibold text-white mb-4">{ar ? 'الفئة' : 'Category'}</h3>
        <div className="space-y-1">
          <label className="flex items-center gap-3 text-sm text-gray-300 cursor-pointer py-2">
            <input
              type="checkbox"
              checked={selectedCategories.length === 0}
              onChange={() => { setSelectedCategories([]); setSelectedCategory('all'); setCurrentPage(1) }}
              className="w-4 h-4 accent-[#1d54b8]"
            />
            <span className="flex-1 font-medium">{ar ? 'جميع المنتجات' : 'All Products'}</span>
            <span className="text-xs text-gray-500">({facets?.categories?.reduce((sum: number, cat: any) => sum + cat.count, 0) || 0})</span>
          </label>
          {categoryOptions.map((item: any) => (
            <label key={item.category} className="flex items-center gap-3 text-sm text-gray-300 cursor-pointer py-2">
              <input
                type="checkbox"
                checked={selectedCategories.length === 1 && selectedCategories[0] === item.category}
                onChange={() => {
                  setCurrentPage(1)
                  if (selectedCategories.length === 1 && selectedCategories[0] === item.category) {
                    setSelectedCategories([])
                    setSelectedCategory('all')
                  } else {
                    setSelectedCategories([item.category])
                    setSelectedCategory(item.category)
                  }
                }}
                className="w-4 h-4 accent-[#1d54b8]"
              />
              <span className="flex-1">{catLabel(item.category)}</span>
              <span className="text-xs text-gray-500">({item.count})</span>
            </label>
          ))}
          {!department && (
            <Link
              href="/store/used"
              className="flex items-center gap-3 text-sm text-amber-400/90 hover:text-amber-300 cursor-pointer py-2"
            >
              <span className="w-4 h-4 rounded border border-amber-500/40 flex items-center justify-center text-[10px]">↺</span>
              <span className="flex-1 font-medium">{ar ? 'المنتجات المستعملة' : 'Used Products'}</span>
              <span className="text-xs text-gray-500">({facets?.conditions?.find((c: any) => c.condition === 'used')?.count || 0})</span>
            </Link>
          )}
        </div>
      </section>

      {facets?.accessoryTypes?.length > 0 && (
        <section>
          <h3 className="text-sm font-medium text-gray-300 mb-3">{ar ? 'نوع الملحق' : 'Accessory Type'}</h3>
          <div className="space-y-1">
            {facets.accessoryTypes.map((item: any) => (
              <label key={item.type} className="flex items-center gap-3 text-sm text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedAccessoryTypes.includes(item.type)}
                  onChange={() => {
                    setCurrentPage(1)
                    setSelectedAccessoryTypes((previous) => previous.includes(item.type)
                      ? previous.filter((type) => type !== item.type)
                      : [...previous, item.type])
                  }}
                  className="w-4 h-4 accent-[#1d54b8]"
                />
                <span className="flex-1">{item.type}</span>
                <span className="text-xs text-gray-500">({item.count})</span>
              </label>
            ))}
          </div>
        </section>
      )}

      {facets?.brands?.length > 0 && (
        <section>
          <h3 className="text-sm font-medium text-gray-300 mb-3">{ar ? 'العلامة التجارية' : 'Brand'}</h3>
          {facets.brands.length > 8 && (
            <input
              type="search"
              aria-label={ar ? 'البحث في العلامات التجارية' : 'Search brands'}
              value={brandSearch}
              onChange={(event) => setBrandSearch(event.target.value)}
              placeholder={ar ? 'ابحث في العلامات...' : 'Search brands...'}
              className="mb-3 h-9 w-full rounded-md border border-white/10 bg-white/5 px-3 text-sm text-white placeholder:text-gray-500"
            />
          )}
          <div className="space-y-1 pr-1">
            {facets.brands
              .filter((item: any) => item.brand.toLowerCase().includes(brandSearch.toLowerCase()))
              .slice(0, showAllBrands ? undefined : 10)
              .map((item: any) => (
              <label key={item.brand} className="flex items-center gap-3 text-sm text-gray-300 cursor-pointer">
                <input type="checkbox" checked={selectedBrands.includes(item.brand)} onChange={() => toggleBrand(item.brand)} className="w-4 h-4 accent-[#1d54b8]" />
                <span className="flex-1">{item.brand}</span><span className="text-xs text-gray-500">({item.count})</span>
              </label>
            ))}
          </div>
          {facets.brands.filter((item: any) => item.brand.toLowerCase().includes(brandSearch.toLowerCase())).length > 10 && (
            <button type="button" onClick={() => setShowAllBrands((value) => !value)} className="mt-2 min-h-9 text-xs font-medium text-[#77a8ed]">
              {showAllBrands ? (ar ? 'عرض أقل' : 'Show Less') : (ar ? 'عرض المزيد' : 'Show More')}
            </button>
          )}
        </section>
      )}
      <section>
        <h3 className="text-sm font-medium text-gray-300 mb-3">{ar ? 'نطاق السعر (جنيه)' : 'Price Range (EGP)'}</h3>
        <div className="grid grid-cols-2 gap-2">
          <input aria-label={ar ? 'الحد الأدنى للسعر' : 'Minimum price'} type="number" min="0" value={priceRange.min || ''} placeholder={ar ? 'الأدنى' : 'Min'}
            onChange={(event) => {
              const min = Math.max(0, Number(event.target.value) || 0)
              setCurrentPage(1)
              setPriceRange((previous) => ({ ...previous, min: previous.max === null ? min : Math.min(min, previous.max) }))
            }}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-sm text-white" />
          <input aria-label={ar ? 'الحد الأقصى للسعر' : 'Maximum price'} type="number" min="0" value={priceRange.max ?? ''} placeholder={ar ? 'الأقصى' : 'Max'}
            onChange={(event) => {
              const max = event.target.value === '' ? null : Math.max(0, Number(event.target.value))
              setCurrentPage(1)
              setPriceRange((previous) => ({ ...previous, max: max === null ? null : Math.max(max, previous.min) }))
            }}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-sm text-white" />
        </div>
      </section>
      {facets?.specifications?.map((facet: any) => facet.type === 'range' ? (
        <section key={facet.key}>
          <h3 className="text-sm font-medium text-gray-300 mb-3">{ar && facet.labelAr ? facet.labelAr : (facet.label || facet.key)}{facet.unit ? ` (${facet.unit})` : ''}</h3>
          <div className="flex gap-2">
            <input aria-label={`${facet.label || facet.key} ${ar ? 'الأدنى' : 'min'}`} type="number" min="0"
              value={selectedRanges[facet.key]?.min ?? ''} placeholder={ar ? 'من' : 'Min'}
              onChange={(event) => setRangeBound(facet.key, 'min', event.target.value)}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-sm text-white" />
            <input aria-label={`${facet.label || facet.key} ${ar ? 'الأقصى' : 'max'}`} type="number" min="0"
              value={selectedRanges[facet.key]?.max ?? ''} placeholder={ar ? 'إلى' : 'Max'}
              onChange={(event) => setRangeBound(facet.key, 'max', event.target.value)}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-sm text-white" />
          </div>
          <p className="mt-1 text-[11px] text-gray-500">{facet.min} – {facet.max}{facet.unit ? ` ${facet.unit}` : ''}</p>
        </section>
      ) : (
        <section key={facet.key}>
          <h3 className="text-sm font-medium text-gray-300 mb-3">{ar && facet.labelAr ? facet.labelAr : (facet.label || facet.key)}</h3>
          <div className="space-y-1 pr-1">
            {(facet.values || []).slice(0, expandedSpecGroups[facet.key] ? undefined : 8).map((item: any) => (
              <label key={item.value} className="flex items-center gap-3 text-sm text-gray-300 cursor-pointer">
                <input type="checkbox" checked={(selectedSpecs[facet.key] || []).includes(item.value)} onChange={() => toggleSpec(facet.key, item.value)} className="w-4 h-4 accent-[#1d54b8]" />
                <span className="flex-1">{item.value}</span><span className="text-xs text-gray-500">({item.count})</span>
              </label>
            ))}
          </div>
          {(facet.values || []).length > 8 && (
            <button type="button" onClick={() => setExpandedSpecGroups((previous) => ({ ...previous, [facet.key]: !previous[facet.key] }))} className="mt-2 min-h-9 text-xs font-medium text-[#77a8ed]">
              {expandedSpecGroups[facet.key] ? (ar ? 'عرض أقل' : 'Show Less') : (ar ? `عرض ${facet.values.length - 8} إضافية` : `Show ${facet.values.length - 8} More`)}
            </button>
          )}
        </section>
      ))}
      {facets?.conditions?.length > 0 && (
        <section>
          <h3 className="text-sm font-medium text-gray-300 mb-3">{ar ? 'الحالة' : 'Condition'}</h3>
          <div className="space-y-1">
            {facets.conditions.map((item: any) => (
              <label key={item.condition} className="flex items-center gap-3 text-sm text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedConditions.includes(item.condition)}
                  onChange={() => {
                    setCurrentPage(1)
                    setSelectedConditions((previous) => previous.includes(item.condition)
                      ? previous.filter((condition) => condition !== item.condition)
                      : [...previous, item.condition])
                  }}
                  className="w-4 h-4 accent-[#1d54b8]"
                />
                <span className="flex-1">{condLabel(item.condition)}</span>
                <span className="text-xs text-gray-500">({item.count})</span>
              </label>
            ))}
          </div>
        </section>
      )}
      <section>
        <h3 className="text-sm font-medium text-gray-300 mb-3">{ar ? 'التوفر' : 'Availability'}</h3>
        <label className="flex items-center gap-3 text-sm text-gray-300 cursor-pointer">
          <input type="checkbox" checked={inStockOnly} onChange={(event) => { setCurrentPage(1); setInStockOnly(event.target.checked) }} className="w-4 h-4 accent-[#1d54b8]" />
          {ar ? 'المتوفر فقط' : 'In Stock Only'}
        </label>
      </section>
    </div>
  )

  const pageNumbers = useMemo(() => {
    const pages: (number | '…')[] = []
    const windowSize = 2
    const push = (n: number | '…') => { if (pages[pages.length - 1] !== n) pages.push(n) }
    push(1)
    if (currentPage - windowSize > 2) push('…')
    for (let p = Math.max(2, currentPage - windowSize); p <= Math.min(totalPages - 1, currentPage + windowSize); p++) push(p)
    if (currentPage + windowSize < totalPages - 1) push('…')
    if (totalPages > 1) push(totalPages)
    return pages
  }, [currentPage, totalPages])

  return (
    <div className="min-h-screen bg-[#020919] overflow-x-hidden">
      <div className="pt-20 lg:pt-32 bg-[#0a0a1a] border-b border-white/5">
        <div className="max-w-[1680px] mx-auto px-4 md:px-6">
          <nav className="hidden h-10 items-center gap-2 text-xs text-gray-500 md:flex" aria-label="Store breadcrumb">
            <Link href="/" className="hover:text-white">{ar ? 'الرئيسية' : 'Home'}</Link><span>/</span>
            {department ? (
              <>
                <Link href="/store" className="hover:text-white">{ar ? 'المتجر' : 'Store'}</Link><span>/</span>
                <span className="text-[#77a8ed]">{dept ? (ar ? dept.ar : dept.en) : ''}</span>
              </>
            ) : (
              <span className="text-gray-300">{ar ? 'المتجر' : 'Store'}</span>
            )}
            {selectedCategories.length === 1 && <><span>/</span><span className="text-[#77a8ed]">{catLabel(selectedCategories[0])}</span></>}
            {selectedCategories.length > 1 && <><span>/</span><span className="text-[#77a8ed]">{ar ? `${selectedCategories.length} فئات` : `${selectedCategories.length} categories`}</span></>}
          </nav>
          <div className="h-14 flex items-center gap-4">
            <div className="flex-1 max-w-xl relative">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input type="search" aria-label={ar ? 'البحث عن المنتجات' : 'Search products'} placeholder={ar ? 'ابحث عن المنتجات...' : 'Search products...'} value={searchQuery}
                onChange={(event) => {
                  setSelectedCategories([])
                  setSelectedCategory('all')
                  setSearchQuery(event.target.value)
                }}
                className="w-full ps-10 pe-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-[#1d54b8]" />
            </div>
          </div>

          {/* Department switcher — always visible */}
          <div className="flex items-center gap-1 pb-2 border-b border-white/5" role="tablist" aria-label={ar ? 'أقسام المتجر' : 'Store departments'}>
            <Link
              href="/store"
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${!department ? 'text-white border-[#1d54b8]' : 'text-gray-400 border-transparent hover:text-white'}`}
            >
              {ar ? 'الكل' : 'All'}
            </Link>
            {DEPARTMENTS.map((d) => (
              <Link
                key={d.id}
                href={`/store/${d.id}`}
                className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${department === d.id ? 'text-white border-[#1d54b8]' : 'text-gray-400 border-transparent hover:text-white'}`}
              >
                {ar ? d.ar : d.en}
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 py-1">
            <button
              type="button"
              onClick={() => setCategoriesOpen((previous) => !previous)}
              className="lg:hidden inline-flex items-center gap-1.5 text-sm font-medium text-[#4b86df]"
              aria-expanded={categoriesOpen}
            >
              {ar ? 'الفئات' : 'Categories'}
              <ChevronDown className={`w-4 h-4 transition-transform ${categoriesOpen ? 'rotate-180' : ''}`} />
            </button>
            <div className={`contents ${categoriesOpen ? '' : 'hidden lg:contents'}`}>
              <button onClick={() => { setSelectedCategories([]); setSelectedCategory('all'); setCurrentPage(1) }} className={`text-sm whitespace-nowrap ${selectedCategories.length === 0 ? 'text-[#4b86df] font-medium' : 'text-gray-400 hover:text-white'}`}>{ar ? 'جميع المنتجات' : 'All'}</button>
              {!department && (
                <>
                  <Link href="/store/speakers" className="text-sm whitespace-nowrap text-gray-400 hover:text-white">
                    {ar ? 'مكبرات الصوت' : 'Speakers'}
                  </Link>
                  <Link href="/store/used" className="text-sm whitespace-nowrap text-gray-400 hover:text-white">
                    {ar ? 'المنتجات المستعملة' : 'Used Products'}
                  </Link>
                  <Link href="/store/security-systems" className="text-sm whitespace-nowrap text-gray-400 hover:text-white">
                    {ar ? 'أنظمة المراقبة' : 'Security & Surveillance'}
                  </Link>
                </>
              )}
              {categoryOptions
                .filter((item: any) => !department || true)
                .map((item: any) => (
                <button key={item.category} onClick={() => {
                  setCurrentPage(1)
                  if (selectedCategories.length === 1 && selectedCategories[0] === item.category) {
                    setSelectedCategories([])
                    setSelectedCategory('all')
                  } else {
                    setSelectedCategories([item.category])
                    setSelectedCategory(item.category)
                  }
                }}
                  className={`text-sm whitespace-nowrap ${selectedCategories.includes(item.category) ? 'text-[#4b86df] font-medium' : 'text-gray-400 hover:text-white'}`}>
                  {catLabel(item.category)} <span className="text-xs opacity-60">({item.count})</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1680px] mx-auto px-4 md:px-6 py-6">
        <div className="mb-5">
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            {department && dept
              ? (ar ? dept.ar : dept.en)
              : selectedCategories.length === 0
                ? (ar ? 'متجر التكنولوجيا' : 'Technology Store')
                : selectedCategories.length === 1
                  ? (ar ? `${catLabel(selectedCategories[0])}` : `${catLabel(selectedCategories[0])} Store`)
                  : (ar ? `${selectedCategories.length} فئات` : `${selectedCategories.length} Categories`)}
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            {department && dept
              ? (ar ? dept.descAr : dept.descEn)
              : selectedCategories.length === 0
                ? (ar
                  ? 'تسوق أجهزة الكمبيوتر والمكونات والإكسسوارات ومنتجات الشبكات الحقيقية.'
                  : 'Shop genuine computers, components, accessories and networking products.')
                : selectedCategories.length === 1
                  ? (ar
                    ? `تصفح منتجات ${catLabel(selectedCategories[0])} المتوفرة في متجر INFOGRA.`
                    : `Browse available ${catLabel(selectedCategories[0])} products from the INFOGRA catalog.`)
                  : (ar ? 'تصفح المنتجات المطابقة لأي من الفئات المحددة.' : 'Browse products matching any of the selected categories.')}
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-6">
          <aside className="hidden lg:block">
            <div className="sticky top-20 lg:top-32 max-h-[calc(100vh-8rem)] lg:max-h-[calc(100vh-9rem)] overflow-y-auto pr-2">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-white">{ar ? 'التصفية' : 'Filters'}</h2>
                {hasActiveFilters && <button onClick={clearFilters} className="text-sm text-[#4b87df] hover:underline">{ar ? 'مسح الكل' : 'Clear all'}</button>}
              </div>
              <FilterContent />
            </div>
          </aside>

          <main className="min-w-0">
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mb-4 p-3 bg-white/[0.04] border border-white/5 rounded-lg">
                {selectedCategories.map((category) => (
                  <Chip
                    key={category}
                    label={catLabel(category)}
                    onRemove={() => {
                      setCurrentPage(1)
                      setSelectedCategories((previous) => {
                        const next = previous.filter((item) => item !== category)
                        setSelectedCategory(next.length === 1 ? next[0] : 'all')
                        return next
                      })
                    }}
                  />
                ))}
                {selectedBrands.map((brand) => <Chip key={brand} label={brand} onRemove={() => toggleBrand(brand)} />)}
                {selectedAccessoryTypes.map((type) => (
                  <Chip key={type} label={catLabel(type)} onRemove={() => setSelectedAccessoryTypes((previous) => previous.filter((item) => item !== type))} />
                ))}
                {Object.entries(selectedSpecs).map(([key, values]) => values.map((value) => (
                  <Chip key={`${key}:${value}`} label={`${key}: ${value}`} onRemove={() => toggleSpec(key, value)} />
                )))}
                {Object.entries(selectedRanges).map(([key, range]) => (range.min !== '' || range.max !== '') && (
                  <Chip key={`range:${key}`} label={`${key}: ${range.min || '…'}–${range.max || '…'}`} onRemove={() => clearRange(key)} />
                ))}
                {selectedConditions.map((condition) => (
                  <Chip key={condition} label={condLabel(condition)} onRemove={() => setSelectedConditions((previous) => previous.filter((item) => item !== condition))} />
                ))}
                {(priceRange.min > 0 || priceRange.max !== null) && (
                  <Chip
                    label={`${fmtPrice(priceRange.min)} – ${priceRange.max === null ? (ar ? 'بلا حد أعلى' : 'No max') : fmtPrice(priceRange.max)}`}
                    onRemove={() => setPriceRange({ min: 0, max: null })}
                  />
                )}
                {inStockOnly && <Chip label={ar ? 'متوفر' : 'In Stock'} onRemove={() => setInStockOnly(false)} />}
                {searchQuery && <Chip label={`"${searchQuery}"`} onRemove={() => setSearchQuery('')} />}
                <button onClick={clearFilters} className="text-xs text-gray-400 hover:text-white px-2">{ar ? 'مسح الكل' : 'Clear all'}</button>
              </div>
            )}

            <div className="flex items-center justify-between min-h-12 mb-4 gap-3">
              <p className="text-sm text-gray-400">{loading ? (ar ? 'جاري التحميل...' : 'Loading…') : (ar ? `${totalProducts.toLocaleString('ar-EG')} منتج` : `${totalProducts.toLocaleString()} products`)}</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setMobileFiltersOpen(true)} className="lg:hidden flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white">
                  <Filter className="w-4 h-4" /> {ar ? 'التصفية' : 'Filters'}
                </button>
                <label className="text-xs text-gray-500" htmlFor="store-sort">{ar ? 'الترتيب' : 'Sort'}</label>
                <select id="store-sort" value={sortBy} onChange={(event) => { setCurrentPage(1); setSortBy(event.target.value) }}
                  className="min-w-40 px-3 py-2 bg-[#111827] border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-[#1d54b8]">
                  <option value="default">{ar ? 'موصى به' : 'Recommended'}</option>
                  <option value="price-low">{ar ? 'السعر: من الأقل للأعلى' : 'Price: Low to High'}</option>
                  <option value="price-high">{ar ? 'السعر: من الأعلى للأقل' : 'Price: High to Low'}</option>
                  <option value="name-asc">{ar ? 'الاسم: أ–ي' : 'Name: A–Z'}</option>
                  <option value="name-desc">{ar ? 'الاسم: ي–أ' : 'Name: Z–A'}</option>
                  <option value="newest">{ar ? 'الأحدث' : 'Newest'}</option>
                </select>
              </div>
            </div>

            {mobileFiltersOpen && (
              <div className="fixed inset-0 bg-black/60 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label={ar ? 'تصفية المنتجات' : 'Product filters'} onMouseDown={(event) => { if (event.target === event.currentTarget) setMobileFiltersOpen(false) }}>
                <div className="absolute inset-y-0 end-0 w-[min(88vw,380px)] bg-[#0a0a1a] p-5 overflow-y-auto">
                  <div className="sticky top-0 z-10 -mx-5 -mt-5 mb-5 px-5 py-4 bg-[#0a0a1a] border-b border-white/10 flex items-center justify-between">
                    <h2 className="text-base font-semibold text-white">{ar ? 'التصفية' : 'Filters'} <span className="text-gray-500">({Object.values(selectedSpecs).reduce((n, v) => n + v.length, 0) + Object.values(selectedRanges).filter((r) => r.min !== '' || r.max !== '').length + selectedBrands.length + selectedAccessoryTypes.length + selectedConditions.length + (inStockOnly ? 1 : 0)})</span></h2>
                    <button aria-label={ar ? 'إغلاق التصفية' : 'Close filters'} onClick={() => setMobileFiltersOpen(false)} className="p-2 text-gray-400"><X className="w-5 h-5" /></button>
                  </div>
                  <FilterContent />
                  <div className="sticky bottom-0 -mx-5 mt-6 px-5 py-4 bg-[#0a0a1a] border-t border-white/10 grid grid-cols-2 gap-3">
                    <button onClick={clearFilters} className="py-3 text-sm text-[#4b86df]">{ar ? 'مسح الكل' : 'Clear All'}</button>
                    <button onClick={() => setMobileFiltersOpen(false)} className="py-3 text-sm bg-[#1d54b8] text-white rounded-lg">{ar ? `عرض ${totalProducts} نتيجة` : `Show ${totalProducts} Results`}</button>
                  </div>
                </div>
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {Array.from({ length: 24 }).map((_, index) => (
                  <div key={index} className="h-[280px] bg-white/[0.04] border border-white/5 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20 border border-white/5 rounded-lg">
                <Package className="w-14 h-14 text-gray-600 mx-auto mb-4" />
                <p className="text-base text-gray-300 mb-2">{ar ? 'لا توجد منتجات مطابقة لهذه التصفية' : 'No products match these filters'}</p>
                <p className="text-sm text-gray-500 mb-5">{ar ? 'أزل أحد القيود أو امسح جميع المرشحات لعرض المزيد من المنتجات.' : 'Remove a restriction or clear all filters to see more products.'}</p>
                <button onClick={clearFilters} className="px-4 py-2 text-sm text-white bg-[#1d54b8] rounded-lg">{ar ? 'مسح جميع المرشحات' : 'Clear all filters'}</button>
              </div>
            ) : (
              <>
                <div ref={gridRef} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 scroll-mt-28">
                  {products.map((product) => (
                    <Link key={product.id} href={`/store/product/${product.id}`} className="min-w-0">
                      <article className="group h-full min-h-[280px] bg-white/[0.045] hover:bg-white/[0.08] border border-white/5 hover:border-[#1d54b8]/40 rounded-lg p-3 cursor-pointer flex flex-col transition-colors">
                        <div className="h-[145px] bg-white/[0.035] rounded-md mb-3 overflow-hidden flex items-center justify-center relative">
                          {product.images?.[0] ? (
                            <ProductImage src={product.images[0]} alt={product.name} unavailableLabel={ar ? 'الصورة غير متوفرة' : 'Image unavailable'} />
                          ) : (
                            <div className="flex flex-col items-center gap-2 text-gray-600"><Package className="w-10 h-10" /><span className="text-[11px]">{ar ? 'الصورة غير متوفرة' : 'Image unavailable'}</span></div>
                          )}
                          <button aria-label={ar ? `أضف ${product.name} إلى المفضلة` : `Add ${product.name} to wishlist`} onClick={(event) => handleWishlistToggle(event, product)}
                            className="absolute top-2 end-2 p-2 bg-black/50 rounded-lg opacity-100 lg:opacity-0 lg:group-hover:opacity-100">
                            <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                          </button>
                        </div>
                        <div className="flex-1 flex flex-col min-h-0">
                          {product.brand && product.brand !== 'Unknown' && <p className="text-xs text-[#4b86df] mb-1 truncate font-medium">{product.brand}</p>}
                          {product.condition && product.condition !== 'new' && (
                            <span className={`mb-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-medium ${product.condition === 'used' ? 'bg-amber-500/15 text-amber-400' : 'bg-white/10 text-gray-300'}`}>{condLabel(product.condition)}</span>
                          )}
                          <h3 className="text-[13px] leading-snug text-white line-clamp-2 mb-2">{product.name}</h3>
                          <div className="mt-auto flex items-center justify-between gap-2">
                            <p className="text-[16px] font-bold text-white">
                              {product.price === null || product.price === undefined
                                ? (ar ? 'السعر عند الطلب' : 'Price on request')
                                : fmtPrice(Number(product.price))}
                            </p>
                            {Number(product.stock) > 0 && <span className="text-[11px] text-green-500 flex items-center gap-1"><Check className="w-3 h-3" />{ar ? 'متوفر' : 'In Stock'}</span>}
                          </div>
                        </div>
                      </article>
                    </Link>
                  ))}
                </div>

                {totalPages > 1 && (
                  <nav aria-label="Product pagination" className="flex flex-wrap justify-center items-center gap-1.5 mt-8">
                    <button aria-label={ar ? 'الصفحة السابقة' : 'Previous page'} onClick={() => goToPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1}
                      className="inline-flex items-center gap-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white disabled:opacity-40 hover:bg-white/10">
                      <ChevronLeft className={`w-4 h-4 ${ar ? 'rotate-180' : ''}`} />{ar ? 'السابق' : 'Prev'}
                    </button>
                    {pageNumbers.map((p, i) => p === '…' ? (
                      <span key={`e${i}`} className="px-2 text-gray-500">…</span>
                    ) : (
                      <button
                        key={p}
                        aria-label={ar ? `الصفحة ${p}` : `Page ${p}`}
                        aria-current={p === currentPage ? 'page' : undefined}
                        onClick={() => goToPage(p)}
                        className={`min-w-10 px-3 py-2 rounded-lg text-sm border ${p === currentPage ? 'bg-[#1d54b8] border-[#1d54b8] text-white font-semibold' : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'}`}
                      >
                        {p}
                      </button>
                    ))}
                    <button aria-label={ar ? 'الصفحة التالية' : 'Next page'} onClick={() => goToPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage >= totalPages}
                      className="inline-flex items-center gap-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white disabled:opacity-40 hover:bg-white/10">
                      {ar ? 'التالي' : 'Next'}<ChevronRight className={`w-4 h-4 ${ar ? 'rotate-180' : ''}`} />
                    </button>
                  </nav>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#1d54b8]/20 text-[#77a8ed] rounded-full text-xs">
      {label}
      <button type="button" aria-label={`Remove ${label}`} onClick={onRemove} className="hover:text-white"><X className="w-3 h-3" /></button>
    </span>
  )
}

function ProductImage({ src, alt, unavailableLabel = 'Image unavailable' }: { src: string; alt: string; unavailableLabel?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <div className="flex flex-col items-center gap-2 text-gray-600"><Package className="w-10 h-10" /><span className="text-[11px]">{unavailableLabel}</span></div>
  return <img src={src} alt={alt} loading="lazy" decoding="async" referrerPolicy="no-referrer"
    onError={() => setFailed(true)} className="w-full h-full object-contain p-3 group-hover:scale-[1.02] transition-transform" />
}
