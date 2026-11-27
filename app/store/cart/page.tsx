'use client'

import { useCart } from '@/lib/store/cart-context'
import { useLanguage } from '@/providers/LanguageProvider'
import { Button } from '@/components/ui/button'
import { Package, Trash2, Plus, Minus, ShoppingBag, MessageCircle, ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { siteConfig } from '@/lib/navigation'

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalItems, totalPrice } = useCart()
  const { locale, isRTL } = useLanguage()
  const ar = locale === 'ar'

  const fmt = (n: number) => new Intl.NumberFormat(ar ? 'ar-EG' : 'en-EG', { maximumFractionDigits: 0 }).format(n)

  const handleWhatsAppOrder = () => {
    const orderItems = items.map(item => ({
      name: item.name,
      sku: item.sku,
      quantity: item.quantity,
      price: item.price,
      url: `https://www.infogra.tech/store/product/${item.productId}`,
    }))
    const header = ar
      ? `مرحباً INFOGRA!\n\nأود طلب:\n\n`
      : `Hello INFOGRA!\n\nI would like to order:\n\n`
    const itemText = orderItems.map((item, i) => ar
      ? `${i + 1}. ${item.name}\n   SKU: ${item.sku}\n   الكمية: ${item.quantity}\n   السعر: EGP ${fmt(item.price)}\n   الرابط: ${item.url}`
      : `${i + 1}. ${item.name}\n   SKU: ${item.sku}\n   Quantity: ${item.quantity}\n   Price: EGP ${fmt(item.price)}\n   Link: ${item.url}`).join('\n\n')
    const footer = ar
      ? `\n\nالإجمالي: EGP ${fmt(totalPrice)}\n\nمن فضلكم تأكيد التوفر.`
      : `\n\nTotal: EGP ${fmt(totalPrice)}\n\nPlease confirm availability.`
    const whatsappUrl = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(header + itemText + footer)}`
    window.open(whatsappUrl, '_blank')
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#020919]">
        <div className="max-w-[1680px] mx-auto px-6 py-16">
          <div className="text-center">
            <ShoppingBag className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-white mb-2">{ar ? 'سلة التسوق فارغة' : 'Your Cart is Empty'}</h1>
            <p className="text-base text-gray-400 mb-6">{ar ? 'تصفح منتجاتنا وأضف ما يعجبك إلى السلة.' : 'Browse our products and add items to your cart.'}</p>
            <Link href="/store"><Button className="bg-[#1d54b8] text-white py-3">{ar ? 'متابعة التسوق' : 'Continue Shopping'}</Button></Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#020919]">
      <div className="h-20 lg:h-32" />
      {/* Header - 48px */}
      <div className="sticky top-20 lg:top-32 z-40 bg-[#0a0a1a] border-b border-white/5">
        <div className="flex items-center h-12 px-6 max-w-[1680px] mx-auto">
          <Link href="/store" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white">
            {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4 rotate-180" />}
            {ar ? 'المتجر' : 'Store'}
          </Link>
        </div>
      </div>

      <div className="max-w-[1680px] mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-white mb-6">{ar ? `سلة التسوق (${totalItems})` : `Shopping Cart (${totalItems})`}</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={item.productId} className="bg-white/5 border border-white/5 rounded-lg p-4 flex gap-4">
                <div className="w-24 h-24 bg-white/5 rounded-lg overflow-hidden flex-shrink-0">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-contain p-2" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><Package className="w-8 h-8 text-gray-600" /></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/store/product/${item.productId}`}>
                    <h3 className="text-base font-medium text-white hover:text-[#1d54b8] line-clamp-2">{item.name}</h3>
                  </Link>
                  <p className="text-sm text-gray-500">SKU: {item.sku}</p>
                  <p className="text-lg font-bold text-white">{ar ? 'ج.م' : 'EGP'} {fmt(item.price)}</p>
                </div>
                <div className="flex flex-col items-end gap-3">
                  <button onClick={() => removeItem(item.productId)} aria-label={ar ? 'حذف من السلة' : 'Remove from cart'} className="text-gray-400 hover:text-red-500">
                    <Trash2 className="w-5 h-5" />
                  </button>
                  <div className="flex items-center border border-white/10 rounded-lg">
                    <button onClick={() => updateQuantity(item.productId, Math.max(1, item.quantity - 1))} aria-label={ar ? 'إنقاص الكمية' : 'Decrease quantity'} className="px-3 py-2 text-white"><Minus className="w-4 h-4" /></button>
                    <span className="px-3 py-2 font-medium text-sm text-white">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} aria-label={ar ? 'زيادة الكمية' : 'Increase quantity'} className="px-3 py-2 text-white"><Plus className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white/5 border border-white/5 rounded-lg p-6 sticky top-28">
              <h2 className="text-lg font-semibold text-white mb-4">{ar ? 'ملخص الطلب' : 'Order Summary'}</h2>
              <div className="space-y-3 mb-4 text-sm">
                <div className="flex justify-between text-gray-400">
                  <span>{ar ? `الإجمالي الفرعي (${totalItems})` : `Subtotal (${totalItems})`}</span>
                  <span className="text-white">{ar ? 'ج.م' : 'EGP'} {fmt(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>{ar ? 'الشحن' : 'Shipping'}</span>
                  <span className="text-white">{ar ? 'يُحسب عند الطلب' : 'Calculated'}</span>
                </div>
              </div>
              <div className="border-t border-white/5 pt-4 mb-4">
                <div className="flex justify-between text-xl font-bold text-white">
                  <span>{ar ? 'الإجمالي' : 'Total'}</span>
                  <span>{ar ? 'ج.م' : 'EGP'} {fmt(totalPrice)}</span>
                </div>
              </div>
              <Button onClick={handleWhatsAppOrder} className="w-full bg-green-600 text-white py-3 mb-3 text-base">
                <MessageCircle className="w-5 h-5 ms-2 me-0" />
                {ar ? 'اطلب عبر واتساب' : 'Order via WhatsApp'}
              </Button>
              <Link href="/store" className="block">
                <Button variant="outline" className="w-full border-white/10 text-white py-3 text-base hover:bg-white/5">
                  {ar ? 'متابعة التسوق' : 'Continue Shopping'}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
