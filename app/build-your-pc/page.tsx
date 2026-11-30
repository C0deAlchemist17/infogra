'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { useLanguage } from '@/providers/LanguageProvider'
import { useCart } from '@/lib/store/cart-context'
import { generateWhatsAppOrderMessage, openWhatsAppOrder } from '@/lib/store/whatsapp-order'
import { siteConfig } from '@/lib/navigation'
import {
  Cpu, CircuitBoard, MemoryStick, MonitorPlay, HardDrive, Zap, Box,
  Fan, Snowflake, CheckCircle2, XCircle, AlertTriangle, Search, X,
  ShoppingCart, Share2, Trash2, RefreshCw, ChevronLeft, ChevronRight,
  Loader2, Package,
} from 'lucide-react'
import type { ComponentSlot } from '@/lib/pcbuilder/specs'
import type { CompatCheck, BuildValidation } from '@/lib/pcbuilder/compatibility'

const SLOTS: { slot: ComponentSlot; icon: any; required: boolean }[] = [
  { slot: 'cpu', icon: Cpu, required: true },
  { slot: 'motherboard', icon: CircuitBoard, required: true },
  { slot: 'ram', icon: MemoryStick, required: true },
  { slot: 'gpu', icon: MonitorPlay, required: false },
  { slot: 'storage', icon: HardDrive, required: false },
  { slot: 'psu', icon: Zap, required: true },
  { slot: 'case', icon: Box, required: true },
  { slot: 'cooler', icon: Snowflake, required: false },
  { slot: 'fans', icon: Fan, required: false },
]

const SLOT_AR: Record<ComponentSlot, string> = {
  cpu: 'المعالج', motherboard: 'اللوحة الأم', ram: 'الذاكرة', gpu: 'كارت الشاشة',
  storage: 'التخزين', psu: 'مزود الطاقة', case: 'الكيسة', cooler: 'مبرد المعالج', fans: 'مراوح إضافية',
}
const SLOT_EN: Record<ComponentSlot, string> = {
  cpu: 'Processor', motherboard: 'Motherboard', ram: 'Memory', gpu: 'Graphics Card',
  storage: 'Storage', psu: 'Power Supply', case: 'Case', cooler: 'CPU Cooler', fans: 'Case Fans',
}

interface SelectedProduct {
  id: string
  name: string
  sku?: string
  price: number
  stock: number
  image?: string | null
  url?: string
}

interface SelectorFilters {
  brand: string
  minPrice: string
  maxPrice: string
  inStock: boolean
  hideConflicts: boolean
  sort: string
}

const DEFAULT_SELECTOR_FILTERS: SelectorFilters = {
  brand: 'all', minPrice: '', maxPrice: '', inStock: false, hideConflicts: false, sort: 'default',
}

interface SelectorProduct extends SelectedProduct {
  compat?: 'pass' | 'fail' | 'unverified' | 'unknown'
  compatReason?: string
  specs?: Record<string, string>
}

const STATUS_AR: Record<string, { label: string; cls: string }> = {
  compatible: { label: 'متوافق', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  issues: { label: 'يوجد تعارض', cls: 'bg-red-500/15 text-red-400 border-red-500/30' },
  unverified: { label: 'يحتاج تحقق', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
  incomplete: { label: 'غير مكتمل', cls: 'bg-blue-500/15 text-blue-400 border-blue-500/30' },
  empty: { label: 'فارغ', cls: 'bg-gray-500/15 text-gray-400 border-gray-500/30' },
}

export default function BuildYourPcPage() {
  const { locale } = useLanguage()
  const ar = locale === 'ar'
  const { addItem } = useCart()

  const [build, setBuild] = useState<Record<string, SelectedProduct>>({})
  const [validation, setValidation] = useState<BuildValidation | null>(null)
  const [selectorSlot, setSelectorSlot] = useState<ComponentSlot | null>(null)
  const [selectorProducts, setSelectorProducts] = useState<SelectorProduct[]>([])
  const [selectorLoading, setSelectorLoading] = useState(false)
  const [selectorSearch, setSelectorSearch] = useState('')
  const [selectorPage, setSelectorPage] = useState(1)
  const [selectorTotal, setSelectorTotal] = useState(0)
  const [selectorTotalPages, setSelectorTotalPages] = useState(1)
  const [selectorBrands, setSelectorBrands] = useState<string[]>([])
  const [selectorFilters, setSelectorFilters] = useState<SelectorFilters>(DEFAULT_SELECTOR_FILTERS)
  const [validating, setValidating] = useState(false)
  const [addingToCart, setAddingToCart] = useState(false)
  const [message, setMessage] = useState('')
  const initRef = useRef(false)

  // API expects build={"cpu":"product-id",...} — ids, not objects
  const buildParam = useMemo(
    () => JSON.stringify(Object.fromEntries(Object.entries(build).map(([s, p]) => [s, p.id]))),
    [build],
  )

  const runValidation = useCallback(async (b: Record<string, SelectedProduct>) => {
    const map = Object.fromEntries(Object.entries(b).map(([s, p]) => [s, p.id]))
    if (Object.keys(map).length === 0) { setValidation(null); return }
    setValidating(true)
    try {
      const res = await fetch('/api/pc-builder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ build: map }),
      })
      const data = await res.json()
      if (res.ok) setValidation(data.validation)
    } catch { /* keep previous */ } finally {
      setValidating(false)
    }
  }, [])

  // init from URL ?build= or localStorage
  useEffect(() => {
    if (initRef.current) return
    initRef.current = true
    const load = async () => {
      let map: Record<string, string> = {}
      try {
        const urlBuild = new URLSearchParams(window.location.search).get('build')
        if (urlBuild) map = JSON.parse(urlBuild)
        else {
          const saved = localStorage.getItem('infogra-pcbuild')
          if (saved) map = JSON.parse(saved)
        }
      } catch { /* ignore */ }
      if (Object.keys(map).length) {
        try {
          const res = await fetch('/api/pc-builder', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ build: map }),
          })
          const data = await res.json()
          if (res.ok) {
            const next: Record<string, SelectedProduct> = {}
            for (const p of data.products) {
              // find slot by matching id in map
              const slot = Object.keys(map).find((s) => map[s] === p.id)
              if (slot) next[slot] = p
            }
            setBuild(next)
            setValidation(data.validation)
          }
        } catch { /* ignore */ }
      }
    }
    load()
  }, [])

  // persist build
  useEffect(() => {
    if (!initRef.current) return
    try { localStorage.setItem('infogra-pcbuild', JSON.stringify(Object.fromEntries(Object.entries(build).map(([s, p]) => [s, p.id])))) } catch { }
  }, [build])

  const selectProduct = (slot: ComponentSlot, product: SelectorProduct) => {
    setBuild((prev) => ({ ...prev, [slot]: product }))
    setSelectorSlot(null)
    setMessage('')
    const next = { ...build, [slot]: product }
    runValidation(next)
  }

  const removeSlot = (slot: ComponentSlot) => {
    const next = { ...build }
    delete next[slot]
    setBuild(next)
    setMessage('')
    runValidation(next)
  }

  const clearBuild = () => { setBuild({}); setValidation(null); setMessage('') }

  const shareBuild = async () => {
    const map = Object.fromEntries(Object.entries(build).map(([s, p]) => [s, p.id]))
    const url = `${window.location.origin}/build-your-pc?build=${encodeURIComponent(JSON.stringify(map))}`
    try {
      await navigator.clipboard.writeText(url)
      setMessage(ar ? 'تم نسخ رابط التجميعة' : 'Build link copied')
    } catch {
      window.prompt(ar ? 'انسخ الرابط' : 'Copy link', url)
    }
  }

  const addBuildToCart = async () => {
    if (!validation) return
    if (validation.overall === 'issues') {
      setMessage(ar ? 'لا يمكن إضافة تجميعة بها تعارضات' : 'Cannot add a build with conflicts')
      return
    }
    if (validation.overall === 'unverified' || validation.overall === 'incomplete') {
      const ok = window.confirm(ar
        ? 'بعض التوافقات غير موثقة. هل تريد المتابعة؟'
        : 'Some compatibility checks are unverified. Continue?')
      if (!ok) return
    }
    setAddingToCart(true)
    try {
      const map = Object.fromEntries(Object.entries(build).map(([s, p]) => [s, p.id]))
      const res = await fetch('/api/pc-builder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ build: map }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      if (data.validation.overall === 'issues') {
        setValidation(data.validation)
        setMessage(ar ? 'التجميعة أصبحت بها تعارض — راجع التقرير' : 'Build now has conflicts')
        return
      }
      let added = 0
      for (const p of data.products) {
        if (Number(p.stock) < p.quantity) continue
        addItem({ productId: p.id, name: p.name, price: p.price, image: p.image || '', sku: p.sku || '' })
        added++
      }
      setMessage(added === data.products.length
        ? (ar ? `تمت إضافة ${added} مكون للسلة` : `Added ${added} components to cart`)
        : (ar ? `تمت إضافة ${added} من ${data.products.length} — بعض المنتجات غير متوفرة` : `Added ${added} of ${data.products.length} — some out of stock`))
    } catch (e: any) {
      setMessage(ar ? `فشل الإضافة: ${e.message}` : `Failed: ${e.message}`)
    } finally {
      setAddingToCart(false)
    }
  }

  const orderWhatsApp = () => {
    const items = Object.values(build).map((p) => ({
      name: p.name,
      sku: p.sku || '',
      quantity: 1,
      price: Number(p.price),
      url: `${siteConfig.url || 'https://www.infogra.tech'}${p.url || `/store/product/${p.id}`}`,
    }))
    if (!items.length) return
    const status = validation ? STATUS_AR[validation.overall]?.label : ''
    let msg = `مرحباً INFOGRA!\n\nأرغب في طلب تجميعة PC مبنية:\n\n`
    items.forEach((it, i) => {
      msg += `${i + 1}. ${it.name}\n   SKU: ${it.sku}\n   Price: EGP ${it.price.toLocaleString()}\n`
    })
    msg += `\n---\nTotal: EGP ${items.reduce((s, i) => s + i.price, 0).toLocaleString()}\n`
    msg += `Compatibility: ${status}\n\nPlease confirm availability.\nThank you!`
    const wa = siteConfig.whatsapp
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, '_blank')
  }

  // ---- selector data ----
  const loadSelector = useCallback(async (slot: ComponentSlot, search: string, page: number, filters: SelectorFilters) => {
    setSelectorLoading(true)
    try {
      const params = new URLSearchParams({ slot, search, page: String(page), limit: '24', build: buildParam })
      if (filters.brand !== 'all') params.set('brand', filters.brand)
      if (filters.minPrice) params.set('minPrice', filters.minPrice)
      if (filters.maxPrice) params.set('maxPrice', filters.maxPrice)
      if (filters.inStock) params.set('inStock', 'true')
      if (filters.hideConflicts) params.set('hideConflicts', 'true')
      if (filters.sort !== 'default') params.set('sort', filters.sort)
      const res = await fetch(`/api/pc-builder?${params}`)
      const data = await res.json()
      if (res.ok) {
        setSelectorProducts(data.products)
        setSelectorTotal(data.pagination.total)
        setSelectorTotalPages(data.pagination.totalPages)
        setSelectorPage(data.pagination.page)
        setSelectorBrands(data.filters?.brands || [])
      }
    } catch { /* ignore */ } finally {
      setSelectorLoading(false)
    }
  }, [buildParam])

  useEffect(() => {
    if (!selectorSlot) return
    const timer = window.setTimeout(() => loadSelector(selectorSlot, selectorSearch, 1, selectorFilters), 250)
    return () => window.clearTimeout(timer)
  }, [selectorSlot, selectorSearch, selectorFilters, loadSelector])

  useEffect(() => {
    if (selectorSlot) loadSelector(selectorSlot, selectorSearch, selectorPage, selectorFilters)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectorPage])

  const openSelector = (slot: ComponentSlot) => {
    setSelectorSlot(slot)
    setSelectorSearch('')
    setSelectorPage(1)
    setSelectorProducts([])
    setSelectorBrands([])
    setSelectorFilters(DEFAULT_SELECTOR_FILTERS)
  }

  const total = validation?.totalPrice ?? Object.values(build).reduce((s, p) => s + Number(p.price || 0), 0)
  const statusInfo = validation ? STATUS_AR[validation.overall] : STATUS_AR.empty

  const compatBadge = (c?: string) => {
    if (c === 'pass') return <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400">{ar ? 'متوافق' : 'OK'}</span>
    if (c === 'fail') return <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/15 text-red-400">{ar ? 'غير متوافق' : 'Conflict'}</span>
    if (c === 'unverified') return <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400">{ar ? 'تحقق' : 'Verify'}</span>
    return null
  }

  return (
    <div className="min-h-screen bg-[#020919] text-white" dir={ar ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto px-4 pb-8 pt-24 lg:pt-36">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-[#1d54b8] to-[#b08bd1] bg-clip-text text-transparent">
            {ar ? 'جمّع جهازك بنفسك' : 'Build Your Own PC'}
          </h1>
          <p className="mt-2 text-gray-400 max-w-2xl">
            {ar
              ? 'اختار مكونات جهازك من منتجات متجر INFOGRA، وسيقوم النظام بفحص توافقها مع بعضها قبل إتمام التجميعة.'
              : 'Pick components from the real INFOGRA store — the system verifies hardware compatibility before you order.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Component slots */}
          <div className="lg:col-span-2 space-y-3">
            {SLOTS.map(({ slot, icon: Icon, required }) => {
              const sel = build[slot]
              return (
                <div key={slot} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#1d54b8]/20 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-[#b08bd1]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{ar ? SLOT_AR[slot] : SLOT_EN[slot]}</span>
                        {required && <span className="text-[10px] text-red-400">{ar ? 'مطلوب' : 'required'}</span>}
                        {sel && compatBadge(validation?.checks.find(c => c.products.includes(sel.name || ''))?.status)}
                      </div>
                      {sel ? (
                        <div className="flex items-center gap-3 mt-1">
                          {sel.image && <Image src={sel.image} alt="" width={40} height={40} className="rounded object-cover" unoptimized />}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm text-gray-200 truncate">{sel.name}</p>
                            <p className="text-xs text-gray-500">{Number(sel.price).toLocaleString()} {ar ? 'ج.م' : 'EGP'} · {sel.stock > 0 ? (ar ? 'متوفر' : 'In stock') : (ar ? 'نفد' : 'Out of stock')}</p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 mt-0.5">{ar ? 'لم يتم الاختيار' : 'Not selected'}</p>
                      )}
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button onClick={() => openSelector(slot)}
                        className="px-3 py-1.5 text-xs rounded-lg bg-[#1d54b8] hover:bg-[#2a6ae0] transition">
                        {sel ? (ar ? 'تغيير' : 'Change') : (ar ? 'اختر المكون' : 'Select')}
                      </button>
                      {sel && (
                        <button onClick={() => removeSlot(slot)} aria-label={ar ? 'إزالة' : 'Remove'}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition">
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Summary panel */}
          <div className="space-y-4">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg">{ar ? 'ملخص التجميعة' : 'Build Summary'}</h2>
                {validating && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
              </div>

              <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-semibold mb-4 ${statusInfo.cls}`}>
                {validation?.overall === 'compatible' ? <CheckCircle2 className="w-4 h-4" /> :
                  validation?.overall === 'issues' ? <XCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {statusInfo.label}
              </div>

              <div className="space-y-2 mb-4 max-h-56 overflow-y-auto">
                {SLOTS.map(({ slot }) => {
                  const sel = build[slot]
                  if (!sel) return null
                  return (
                    <div key={slot} className="flex justify-between text-sm gap-2">
                      <span className="text-gray-400 truncate">{ar ? SLOT_AR[slot] : SLOT_EN[slot]}</span>
                      <span className="font-medium shrink-0">{Number(sel.price).toLocaleString()} {ar ? 'ج.م' : 'EGP'}</span>
                    </div>
                  )
                })}
                {!Object.keys(build).length && <p className="text-sm text-gray-500">{ar ? 'لا توجد مكونات مختارة' : 'No components selected'}</p>}
              </div>

              <div className="border-t border-white/10 pt-3 mb-4">
                <div className="flex justify-between font-bold text-lg">
                  <span>{ar ? 'الإجمالي' : 'Total'}</span>
                  <span className="text-[#b08bd1]">{total.toLocaleString()} {ar ? 'ج.م' : 'EGP'}</span>
                </div>
                {validation?.estimatedPowerW && (
                  <p className="text-xs text-gray-500 mt-1">
                    {ar ? `استهلاك تقديري: ~${validation.estimatedPowerW} واط` : `Est. power draw: ~${validation.estimatedPowerW}W`}
                  </p>
                )}
              </div>

              {/* Compatibility checks */}
              {validation && validation.checks.length > 0 && (
                <div className="mb-4 space-y-1.5 max-h-64 overflow-y-auto">
                  {validation.checks.filter(c => c.status !== 'pass' || true).slice(0, 30).map((c: CompatCheck) => (
                    <div key={c.id} className={`text-xs rounded-lg p-2 border ${
                      c.status === 'fail' ? 'border-red-500/30 bg-red-500/10' :
                      c.status === 'unverified' ? 'border-amber-500/30 bg-amber-500/10' :
                      'border-emerald-500/20 bg-emerald-500/5'}`}>
                      <div className="flex items-center gap-1.5 font-medium">
                        {c.status === 'fail' ? <XCircle className="w-3.5 h-3.5 text-red-400" /> :
                          c.status === 'unverified' ? <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> :
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                        <span>{ar ? c.messageAr : c.messageEn}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <button onClick={addBuildToCart} disabled={addingToCart || !Object.keys(build).length}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1d54b8] hover:bg-[#2a6ae0] disabled:opacity-40 transition font-semibold">
                  {addingToCart ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingCart className="w-4 h-4" />}
                  {ar ? 'إضافة التجميعة للسلة' : 'Add Build to Cart'}
                </button>
                <button onClick={orderWhatsApp} disabled={!Object.keys(build).length}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 transition font-semibold">
                  <Package className="w-4 h-4" />
                  {ar ? 'طلب عبر واتساب' : 'Order via WhatsApp'}
                </button>
                <div className="flex gap-2">
                  <button onClick={shareBuild} disabled={!Object.keys(build).length}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-40 text-sm transition">
                    <Share2 className="w-4 h-4" />{ar ? 'مشاركة' : 'Share'}
                  </button>
                  <button onClick={clearBuild}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-red-500/20 disabled:opacity-40 text-sm transition">
                    <Trash2 className="w-4 h-4" />{ar ? 'تفريغ' : 'Clear'}
                  </button>
                </div>
                {message && <p className="text-xs text-center text-gray-400 pt-1">{message}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product selector modal */}
      {selectorSlot && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4" dir={ar ? 'rtl' : 'ltr'}>
          <div className="w-full sm:max-w-3xl max-h-[85vh] bg-[#0a1128] border border-white/10 rounded-t-2xl sm:rounded-2xl flex flex-col">
            <div className="flex items-center gap-3 p-4 border-b border-white/10">
              <h3 className="font-bold flex-1">{ar ? SLOT_AR[selectorSlot] : SLOT_EN[selectorSlot]}</h3>
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input value={selectorSearch} onChange={(e) => setSelectorSearch(e.target.value)}
                  placeholder={ar ? 'ابحث بالاسم أو الموديل...' : 'Search name or model...'}
                  className="w-full ps-9 pe-3 py-2 text-sm rounded-lg bg-white/5 border border-white/10 focus:border-[#1d54b8] outline-none" />
              </div>
              <button onClick={() => setSelectorSlot(null)} className="p-2 rounded-lg hover:bg-white/10"><X className="w-5 h-5" /></button>
            </div>
            <div className="flex flex-wrap items-center gap-2 px-4 py-3 border-b border-white/10">
              <select value={selectorFilters.brand}
                onChange={(e) => setSelectorFilters((f) => ({ ...f, brand: e.target.value }))}
                className="px-2 py-1.5 text-xs rounded-lg bg-white/5 border border-white/10 focus:border-[#1d54b8] outline-none">
                <option value="all">{ar ? 'كل الماركات' : 'All brands'}</option>
                {selectorBrands.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
              <select value={selectorFilters.sort}
                onChange={(e) => setSelectorFilters((f) => ({ ...f, sort: e.target.value }))}
                className="px-2 py-1.5 text-xs rounded-lg bg-white/5 border border-white/10 focus:border-[#1d54b8] outline-none">
                <option value="default">{ar ? 'الافتراضي' : 'Default'}</option>
                <option value="price-low">{ar ? 'السعر: من الأقل' : 'Price: low to high'}</option>
                <option value="price-high">{ar ? 'السعر: من الأعلى' : 'Price: high to low'}</option>
                <option value="name-asc">{ar ? 'الاسم: أ-ي' : 'Name: A-Z'}</option>
                <option value="name-desc">{ar ? 'الاسم: ي-أ' : 'Name: Z-A'}</option>
              </select>
              <input value={selectorFilters.minPrice} inputMode="numeric" placeholder={ar ? 'من (ج.م)' : 'Min EGP'}
                onChange={(e) => setSelectorFilters((f) => ({ ...f, minPrice: e.target.value.replace(/\D/g, '') }))}
                className="w-24 px-2 py-1.5 text-xs rounded-lg bg-white/5 border border-white/10 focus:border-[#1d54b8] outline-none" />
              <input value={selectorFilters.maxPrice} inputMode="numeric" placeholder={ar ? 'إلى (ج.م)' : 'Max EGP'}
                onChange={(e) => setSelectorFilters((f) => ({ ...f, maxPrice: e.target.value.replace(/\D/g, '') }))}
                className="w-24 px-2 py-1.5 text-xs rounded-lg bg-white/5 border border-white/10 focus:border-[#1d54b8] outline-none" />
              <label className="flex items-center gap-1.5 text-xs text-gray-300 cursor-pointer">
                <input type="checkbox" checked={selectorFilters.inStock}
                  onChange={(e) => setSelectorFilters((f) => ({ ...f, inStock: e.target.checked }))}
                  className="accent-[#1d54b8]" />
                {ar ? 'المتوفر فقط' : 'In stock only'}
              </label>
              {selectorSlot !== 'fans' && Object.keys(build).some((s) => s !== selectorSlot) && (
                <label className="flex items-center gap-1.5 text-xs text-gray-300 cursor-pointer">
                  <input type="checkbox" checked={selectorFilters.hideConflicts}
                    onChange={(e) => setSelectorFilters((f) => ({ ...f, hideConflicts: e.target.checked }))}
                    className="accent-[#1d54b8]" />
                  {ar ? 'إخفاء التعارضات المعروفة' : 'Hide known conflicts'}
                </label>
              )}
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {selectorLoading && (
                <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
              )}
              {!selectorLoading && selectorProducts.map((p) => (
                <button key={p.id} onClick={() => selectProduct(selectorSlot, p)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-white/10 hover:border-[#1d54b8] hover:bg-white/5 transition text-start">
                  {p.image ? (
                    <Image src={p.image} alt="" width={56} height={56} className="rounded-lg object-cover shrink-0" unoptimized />
                  ) : <div className="w-14 h-14 rounded-lg bg-white/5 shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs text-gray-500">
                      {Number(p.price).toLocaleString()} {ar ? 'ج.م' : 'EGP'} · {p.stock > 0 ? (ar ? 'متوفر' : 'In stock') : (ar ? 'نفد' : 'Out of stock')}
                      {p.sku ? ` · ${p.sku}` : ''}
                    </p>
                    {p.specs && Object.keys(p.specs).length > 0 && (
                      <p className="text-[11px] text-gray-400 mt-0.5">{Object.entries(p.specs).map(([k, v]) => `${k}: ${v}`).join(' · ')}</p>
                    )}
                    {p.compatReason && <p className="text-[11px] text-amber-400/80 mt-0.5 truncate">{p.compatReason}</p>}
                  </div>
                  {compatBadge(p.compat)}
                </button>
              ))}
              {!selectorLoading && selectorProducts.length === 0 && (
                <p className="text-center text-gray-500 py-10">{ar ? 'لا توجد منتجات' : 'No products found'}</p>
              )}
            </div>
            {selectorTotalPages > 1 && (
              <div className="flex items-center justify-center gap-3 p-3 border-t border-white/10 text-sm">
                <button disabled={selectorPage <= 1} onClick={() => setSelectorPage(selectorPage - 1)}
                  className="p-2 rounded-lg bg-white/5 disabled:opacity-30 hover:bg-white/10">
                  {ar ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                </button>
                <span className="text-gray-400">{selectorPage} / {selectorTotalPages} ({selectorTotal})</span>
                <button disabled={selectorPage >= selectorTotalPages} onClick={() => setSelectorPage(selectorPage + 1)}
                  className="p-2 rounded-lg bg-white/5 disabled:opacity-30 hover:bg-white/10">
                  {ar ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
