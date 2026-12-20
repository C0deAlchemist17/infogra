'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Check, ChevronLeft, ChevronRight, Copy, Heart, Minus, Package, Plus, ShoppingBag, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/lib/store/cart-context'
import { useWishlist } from '@/lib/store/wishlist-context'
import { useLanguage } from '@/providers/LanguageProvider'
import { siteConfig } from '@/lib/navigation'
import { getSpecificationEntries, getProductCompleteness } from '@/lib/store/product-information'
import { variantDimensions, matchVariant, variantView, type ProductVariant } from '@/lib/store/variants'

const CATEGORY_AR: Record<string, string> = {
  accessories: 'إكسسوارات',
  monitors: 'شاشات',
  laptops: 'لابتوبات',
  'graphics-cards': 'كروت شاشة',
  processors: 'معالجات',
  motherboards: 'ماذربورد',
  memory: 'رامات',
  storage: 'تخزين',
  cases: 'كيسات',
  'power-supplies': 'باور سبلاي',
  cooling: 'تبريد',
  keyboards: 'كيبورد',
  mice: 'ماوس',
  headsets: 'سماعات',
  speakers: 'مكبرات صوت',
  networking: 'شبكات',
  printers: 'طابعات',
  'gaming-accessories': 'إكسسوارات ألعاب',
  'pc-parts': 'قطع غيار',
}

const CONDITION_AR: Record<string, string> = {
  new: 'جديد',
  used: 'مستعمل',
  refurbished: 'مجدد',
  open_box: 'مفتوح الصندوق',
}

function normalizeCatalogImage(url: string) {
  if (!url) return ''
  return url.replace(/^(https?:\/\/[^/]+)\/\/[^/]+\//, '$1/')
}

function isVerified(product: any, key: string) {
  return product?.specificationSources?.[key]?.verified === true
}

export default function ProductPageClient({ product, related = [] }: { product: any; related?: any[] }) {
  const [selectedImage, setSelectedImage] = useState(0)
  const [mainImageFailed, setMainImageFailed] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [copied, setCopied] = useState(false)
  const [variantSelection, setVariantSelection] = useState<Record<string, string>>({})
  const { addItem } = useCart()
  const { isInWishlist, addItem: addToWishlist, removeItem: removeFromWishlist } = useWishlist()
  const { locale, isRTL } = useLanguage()
  const ar = locale === 'ar'

  const numberFmt = useMemo(() => new Intl.NumberFormat(ar ? 'ar-EG' : 'en-EG', { maximumFractionDigits: 0 }), [ar])
  const price = (n: number) => `${ar ? 'ج.م' : 'EGP'} ${numberFmt.format(n)}`

  const specifications = useMemo(() => getSpecificationEntries(product), [product])
  const variants = useMemo<ProductVariant[]>(() => Array.isArray(product.variants) ? product.variants : [], [product])
  const variantDims = useMemo(() => variantDimensions(variants), [variants])
  const activeVariant = useMemo(() => matchVariant(variants, variantSelection), [variants, variantSelection])
  const display = variantView(product, activeVariant)
  const displayImages = activeVariant?.images?.length ? activeVariant.images : (product.images || [])

  useEffect(() => {
    setSelectedImage(0)
    setMainImageFailed(false)
  }, [activeVariant?.id])
  const completeness = getProductCompleteness(product)
  const features = Array.isArray(product.features)
    ? product.features.map((feature: unknown) => String(feature).trim()).filter(Boolean)
    : []
  const documentation = Array.isArray(product.documentation) ? product.documentation : []
  const sources = product.specificationSources && typeof product.specificationSources === 'object'
    ? Object.entries(product.specificationSources)
    : []

  if (!product) return null

  const variantLabel = activeVariant?.label
    || (activeVariant?.attributes ? Object.values(activeVariant.attributes).join(' / ') : '')
  const cartProductId = activeVariant ? `${product.id}::${activeVariant.id}` : product.id
  const cartName = variantLabel ? `${product.name} — ${variantLabel}` : product.name

  const handleAddToCart = () => {
    addItem({
      productId: cartProductId,
      name: cartName,
      price: Number(display.price),
      image: displayImages?.[0] || '',
      sku: display.sku || '',
    })
  }

  const handleWishlistToggle = () => {
    if (isInWishlist(product.id)) removeFromWishlist(product.id)
    else addToWishlist({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images?.[0] || '',
      sku: product.sku || '',
    })
  }

  const handleWhatsAppOrder = () => {
    const productUrl = typeof window !== 'undefined' ? window.location.href : `https://www.infogra.tech/store/product/${product.id}`
    const priceText = display.price === null || display.price === undefined
      ? (ar ? 'السعر عند الطلب' : 'Price on request')
      : `EGP ${numberFmt.format(Number(display.price))}`
    const totalText = display.price === null || display.price === undefined
      ? ''
      : `\n${ar ? 'الإجمالي' : 'Total'}: EGP ${numberFmt.format(Number(display.price) * quantity)}`
    const message = ar
      ? `مرحباً INFOGRA!\n\nأود طلب:\n\nالمنتج: ${cartName}\nSKU: ${display.sku || 'N/A'}\nالكمية: ${quantity}\nالسعر: ${priceText}${totalText}\n\nرابط المنتج:\n${productUrl}\n\nمن فضلكم تأكيد التوفر.`
      : `Hello INFOGRA!\n\nI would like to order:\n\nProduct: ${cartName}\nSKU: ${display.sku || 'N/A'}\nQuantity: ${quantity}\nPrice: ${priceText}${totalText}\n\nProduct link:\n${productUrl}\n\nPlease confirm availability.`
    window.open(`https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(message)}`, '_blank')
  }

  const copySpecifications = async () => {
    const text = specifications.map((item) => `${item.label}: ${item.value}`).join('\n')
    await navigator.clipboard.writeText(text)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  const categoryKey = String(product.category || '').toLowerCase()
  const categoryLabel = ar
    ? (CATEGORY_AR[categoryKey] || String(product.category || '').replace(/[-_]/g, ' '))
    : String(product.category || '').replace(/[-_]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
  const conditionKey = String(product.condition || '').toLowerCase().replace(/[\s-]+/g, '_')
  const conditionLabel = ar
    ? (CONDITION_AR[conditionKey] || String(product.condition || ''))
    : String(product.condition || '').replace(/^\w/, (letter) => letter.toUpperCase())

  const BackIcon = isRTL ? ChevronRight : ChevronLeft
  const viewAllLabel = ar ? `عرض جميع منتجات ${categoryLabel}` : `View All ${categoryLabel} Products`

  return (
    <div className="min-h-screen bg-[#020919]">
      <div className="h-20 lg:h-32" />
      <div className="border-b border-white/5 bg-[#0a0a1a]">
        <nav className="mx-auto flex h-12 max-w-[1680px] items-center gap-2 px-4 text-sm text-gray-400 md:px-6" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-white">{ar ? 'الرئيسية' : 'Home'}</Link>
          <span className="text-gray-600">/</span>
          <Link href="/store" className="hover:text-white">{ar ? 'المتجر' : 'Store'}</Link>
          {product.category && (
            <>
              <span className="text-gray-600">/</span>
              <Link href={`/store?category=${encodeURIComponent(product.category)}`} className="hover:text-white">{categoryLabel}</Link>
              <span className="text-gray-600">/</span>
              <span className="text-white truncate max-w-[200px]">{product.name}</span>
            </>
          )}
        </nav>
      </div>

      <div className="mx-auto max-w-[1680px] px-4 py-6 md:px-6 md:py-8">
        {product.category && (
          <div className="mb-4">
            <Link href={`/store?category=${encodeURIComponent(product.category)}`} className="inline-flex items-center gap-2 text-sm text-[#77a8ed] hover:underline">
              <BackIcon className="w-4 h-4" />
              {viewAllLabel}
            </Link>
          </div>
        )}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(360px,520px)_minmax(360px,1fr)]">
          <section aria-label={ar ? 'صور المنتج' : 'Product images'}>
            <div className="mb-4 aspect-square overflow-hidden rounded-lg border border-white/10 bg-white/[0.035]">
              {displayImages?.[selectedImage] && !mainImageFailed ? (
                <img
                  src={normalizeCatalogImage(displayImages[selectedImage])}
                  alt={product.name}
                  className="h-full w-full object-contain p-4 md:p-8"
                  onError={() => setMainImageFailed(true)}
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-gray-600">
                  <Package className="h-20 w-20" />
                  <span className="text-sm">{ar ? 'الصورة غير متوفرة' : 'Verified image unavailable'}</span>
                </div>
              )}
            </div>
            {displayImages?.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {displayImages.map((image: string, index: number) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => { setSelectedImage(index); setMainImageFailed(false) }}
                    aria-label={ar ? `عرض الصورة ${index + 1}` : `View product image ${index + 1}`}
                    aria-current={selectedImage === index}
                    className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-white/[0.03] ${selectedImage === index ? 'border-[#1d54b8]' : 'border-white/10'}`}
                  >
                    <img src={normalizeCatalogImage(image)} alt="" className="h-full w-full object-contain p-2" />
                  </button>
                ))}
              </div>
            )}
          </section>

          <section aria-labelledby="product-title" className="min-w-0">
            {product.brand && product.brand !== 'Unknown' && <p className="mb-2 text-sm font-medium text-[#77a8ed]">{product.brand}</p>}
            <h1 id="product-title" className="mb-3 text-2xl font-bold leading-tight text-white md:text-3xl">{product.name}</h1>

            <dl className="mb-5 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              {product.sku && <div><dt className="text-gray-500">SKU</dt><dd className="text-gray-200" dir="ltr">{display.sku || product.sku}</dd></div>}
              {product.model && <div><dt className="text-gray-500">{ar ? 'الموديل' : 'Model'}</dt><dd className="text-gray-200" dir="auto">{product.model}</dd></div>}
              {product.mpn && <div><dt className="text-gray-500">MPN</dt><dd className="text-gray-200" dir="ltr">{product.mpn}</dd></div>}
              {product.ean && <div><dt className="text-gray-500">EAN</dt><dd className="text-gray-200" dir="ltr">{product.ean}</dd></div>}
              {product.category && <div><dt className="text-gray-500">{ar ? 'الفئة' : 'Category'}</dt><dd className="text-gray-200">{categoryLabel}</dd></div>}
              {product.condition && <div><dt className="text-gray-500">{ar ? 'الحالة' : 'Condition'}</dt><dd className="text-gray-200">{conditionLabel}</dd></div>}
            </dl>

            {variantDims.length > 0 && (
              <div className="mb-5 space-y-3">
                {variantDims.map((dim) => {
                  const options = Array.from(new Set(variants.map((v) => v.attributes?.[dim]).filter(Boolean) as string[]))
                  return (
                    <div key={dim}>
                      <p className="mb-1.5 text-xs font-medium text-gray-500">{dim}</p>
                      <div className="flex flex-wrap gap-2">
                        {options.map((option) => {
                          const selected = variantSelection[dim] === option
                          const compatible = variants.some((v) =>
                            v.attributes?.[dim] === option &&
                            Object.entries(variantSelection).every(([d, val]) => d === dim || v.attributes?.[d] === val))
                          return (
                            <button
                              key={option}
                              type="button"
                              disabled={!compatible}
                              onClick={() => {
                                setVariantSelection((previous) => {
                                  const next = { ...previous }
                                  if (selected) delete next[dim]
                                  else next[dim] = option
                                  return next
                                })
                              }}
                              className={`min-h-9 rounded-lg border px-3 text-sm transition-colors ${
                                selected
                                  ? 'border-[#1d54b8] bg-[#1d54b8]/20 text-white'
                                  : compatible
                                    ? 'border-white/15 bg-white/[0.04] text-gray-200 hover:border-[#1d54b8]/60'
                                    : 'border-white/5 bg-white/[0.02] text-gray-600 cursor-not-allowed'
                              }`}
                            >
                              {option}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
                {variantLabel && <p className="text-xs text-[#77a8ed]">{ar ? 'الخيار المحدد' : 'Selected'}: {variantLabel}</p>}
              </div>
            )}

            <div className="mb-5 flex items-baseline gap-3">
              {display.price === null || display.price === undefined ? (
                <p className="text-xl font-semibold text-amber-400">{ar ? 'السعر عند الطلب — تواصل معنا' : 'Price on request — contact us'}</p>
              ) : (
                <p className="text-3xl font-bold text-white">{price(Number(display.price))}</p>
              )}
              {Number(display.originalPrice) > Number(display.price) && (
                <p className="text-base text-gray-500 line-through">{price(Number(display.originalPrice))}</p>
              )}
            </div>

            <div className="mb-5 flex items-center gap-3">
              {Number(display.stock) > 0 ? (
                <><Check className="h-5 w-5 text-green-500" /><span className="text-sm font-medium text-green-500">{ar ? 'متوفر' : 'In stock'}</span></>
              ) : (
                <><X className="h-5 w-5 text-red-500" /><span className="text-sm font-medium text-red-500">{ar ? 'غير متوفر' : 'Out of stock'}</span></>
              )}
              <button type="button" onClick={handleWishlistToggle} className="ms-auto min-h-11 min-w-11" aria-label={isInWishlist(product.id) ? (ar ? 'إزالة من المفضلة' : 'Remove from wishlist') : (ar ? 'أضف إلى المفضلة' : 'Add to wishlist')}>
                <Heart className={`mx-auto h-6 w-6 ${isInWishlist(product.id) ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
              </button>
            </div>

            {features.length > 0 && (
              <ul className="mb-5 space-y-2 text-sm text-gray-300">
                {features.slice(0, 6).map((feature: string, index: number) => (
                  <li key={`${feature}-${index}`} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#77a8ed]" /><span>{feature}</span></li>
                ))}
              </ul>
            )}

            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-12 items-center rounded-lg border border-white/10">
                <button type="button" aria-label={ar ? 'إنقاص الكمية' : 'Decrease quantity'} onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="flex h-12 w-12 items-center justify-center"><Minus className="h-4 w-4" /></button>
                <span className="min-w-10 text-center text-base font-medium" dir="ltr">{quantity}</span>
                <button type="button" aria-label={ar ? 'زيادة الكمية' : 'Increase quantity'} onClick={() => setQuantity((value) => value + 1)} className="flex h-12 w-12 items-center justify-center"><Plus className="h-4 w-4" /></button>
              </div>
              <Button type="button" onClick={handleAddToCart} disabled={Number(display.stock) <= 0 || display.price === null || display.price === undefined} className="h-12 flex-1 bg-[#1d54b8] text-white">
                <ShoppingBag className="me-2 h-5 w-5" />{ar ? 'أضف إلى السلة' : 'Add to Cart'}
              </Button>
            </div>
            <Button type="button" onClick={handleWhatsAppOrder} className="h-12 w-full bg-green-600 text-white">
              {ar ? 'اطلب عبر واتساب' : 'Order via WhatsApp'}
            </Button>
          </section>
        </div>

        <div className="mt-10 space-y-10">
          {product.description && (
            <section aria-labelledby="overview-heading">
              <h2 id="overview-heading" className="mb-4 text-xl font-semibold">{ar ? 'نبذة عن المنتج' : 'Product overview'}</h2>
              <div className="rounded-lg border border-white/10 bg-white/[0.025] p-4 text-sm leading-7 text-gray-300 md:p-6" dir="auto">{product.description}</div>
            </section>
          )}

          {specifications.length > 0 && (
            <section aria-labelledby="specifications-heading">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 id="specifications-heading" className="text-xl font-semibold">{ar ? 'المواصفات الفنية' : 'Technical specifications'}</h2>
                <button type="button" onClick={copySpecifications} className="flex min-h-11 items-center gap-2 rounded-lg border border-white/10 px-3 text-sm text-gray-300">
                  <Copy className="h-4 w-4" />{copied ? (ar ? 'تم النسخ' : 'Copied') : (ar ? 'نسخ' : 'Copy')}
                </button>
              </div>
              <div className="overflow-hidden rounded-lg border border-white/10">
                <table className="w-full table-fixed text-sm">
                  <tbody>
                    {specifications.map((item) => (
                      <tr key={item.key} className="border-t border-white/[0.07] first:border-t-0">
                        <th scope="row" className="w-[38%] px-3 py-3 text-start align-top font-medium text-gray-400 md:w-[32%] md:px-5">{item.label}</th>
                        <td className="px-3 py-3 text-start align-top text-gray-100 md:px-5" dir="auto">
                          {item.value}
                          {isVerified(product, item.key) && <span className="ms-2 text-[10px] text-green-500">{ar ? 'موثّق' : 'Verified'}</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {documentation.length > 0 && (
            <section aria-labelledby="documentation-heading">
              <h2 id="documentation-heading" className="mb-4 text-xl font-semibold">{ar ? 'الوثائق' : 'Documentation'}</h2>
              <div className="space-y-2">
                {documentation.map((document: any, index: number) => (
                  <a key={`${document.url}-${index}`} href={document.url} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center rounded-lg border border-white/10 px-4 text-sm text-[#77a8ed] hover:bg-white/5">
                    {document.title || document.url}
                  </a>
                ))}
              </div>
            </section>
          )}

          {sources.length > 0 && (
            <section aria-labelledby="sources-heading">
              <h2 id="sources-heading" className="mb-4 text-xl font-semibold">{ar ? 'مصادر المواصفات' : 'Specification sources'}</h2>
              <ul className="space-y-2 text-sm text-gray-300">
                {sources.map(([key, source]: [string, any]) => (
                  <li key={key} className="rounded-lg border border-white/10 p-3">
                    <span className="font-medium" dir="ltr">{key}:</span>{' '}
                    {source.url ? <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-[#77a8ed] underline">{source.title || source.url}</a> : (ar ? 'لا يوجد رابط مصدر مسجل' : 'No source URL recorded')}
                    {source.verified ? (ar ? ' · موثّق' : ' · Verified') : (ar ? ' · غير موثّق' : ' · Unverified')}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {completeness.status === 'missing' && (
            <p className="text-sm text-gray-500">{ar ? 'المواصفات الفنية الموثّقة غير متوفرة لهذا المنتج بعد.' : 'Verified technical specifications are not yet available for this product.'}</p>
          )}

          {related.length > 0 && (
            <section aria-labelledby="related-heading">
              <div className="mb-4 flex items-center justify-between">
                <h2 id="related-heading" className="text-xl font-semibold">{ar ? 'منتجات مشابهة' : 'Similar Products'}</h2>
                <Link href={`/store?category=${encodeURIComponent(product.category)}`} className="min-h-11 flex items-center text-sm text-[#77a8ed] hover:underline">
                  {viewAllLabel}
                </Link>
              </div>
              <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 md:grid md:grid-cols-4 md:overflow-visible">
                {related.slice(0, 4).map((item) => (
                  <Link key={item.id} href={`/store/product/${item.id}`} className="group h-[360px] w-[250px] shrink-0 snap-start flex flex-col rounded-xl border border-white/10 bg-white/[0.055] p-4 hover:border-[#1d54b8]/60 transition-colors md:w-auto">
                    <div className="mb-4 h-[190px] w-full rounded-lg bg-white/[0.03] overflow-hidden flex items-center justify-center">
                      {item.images?.[0] ? (
                        <img src={normalizeCatalogImage(item.images[0])} alt={item.name} loading="lazy" className="w-full h-full object-contain p-3" />
                      ) : (
                        <Package className="w-12 h-12 text-gray-600" />
                      )}
                    </div>
                    {item.brand && item.brand !== 'Unknown' && (
                      <p className="text-xs text-[#77a8ed] mb-1 truncate">{item.brand}</p>
                    )}
                    <p className="line-clamp-2 min-h-10 text-sm text-white mb-2 leading-snug">{item.name}</p>
                    <div className="mt-auto flex items-end justify-between">
                      <p className="text-lg font-bold text-white">{price(Number(item.price))}</p>
                      {item.stock > 0 && (
                        <span className="text-xs text-green-500 flex items-center gap-1">
                          <Check className="w-3 h-3" />{ar ? 'متوفر' : 'In Stock'}
                        </span>
                      )}
                    </div>
                    <span className="mt-3 flex min-h-10 items-center justify-center rounded-lg border border-[#1d54b8]/50 text-sm text-[#77a8ed]">{ar ? 'عرض المنتج' : 'View Product'}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
