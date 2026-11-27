'use client'

import { useWishlist } from '@/lib/store/wishlist-context'
import { useCart } from '@/lib/store/cart-context'
import { Button } from '@/components/ui/button'
import { Package, Trash2, ShoppingBag, Heart, ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { useLanguage } from '@/providers/LanguageProvider'

export default function WishlistPage() {
  const { items, removeItem, clearWishlist } = useWishlist()
  const { addItem } = useCart()
  const { locale, isRTL } = useLanguage()
  const ar = locale === 'ar'
  const fmt = (n:number) => `${ar ? 'ج.م' : 'EGP'} ${n.toLocaleString(ar ? 'ar-EG' : 'en-US')}`

  const handleAddToCart = (item: any) => {
    addItem({
      productId: item.productId,
      name: item.name,
      price: item.price,
      image: item.image,
      sku: item.sku
    })
    removeItem(item.productId)
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#020919]">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <Heart className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-white mb-2">{ar ? 'المفضلة فارغة' : 'Your Wishlist is Empty'}</h1>
            <p className="text-gray-400 text-sm mb-6">
              {ar ? 'احفظ المنتجات اللي بتحبها بالضغط على أيقونة القلب.' : 'Save products you love by clicking the heart icon.'}
            </p>
            <Link href="/store">
              <Button className="bg-[#1d54b8] hover:bg-[#1d54b8]/80 text-white">
                {ar ? 'تصفح المنتجات' : 'Browse Products'}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#020919]">
      <div className="h-20 lg:h-32" />
      {/* Compact Header */}
      <div className="border-b border-white/10 bg-[#020919]/95 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <Link href="/store" className="inline-flex items-center text-sm text-gray-400 hover:text-white transition-colors">
            {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4 rotate-180" />}
            {ar ? 'العودة للمتجر' : 'Back to Store'}
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">{ar ? `المفضلة (${items.length})` : `Wishlist (${items.length} items)`}</h1>
          <button
            onClick={clearWishlist}
            className="text-sm text-gray-400 hover:text-red-500 transition-colors"
          >
            {ar ? 'مسح الكل' : 'Clear All'}
          </button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((item) => (
            <div key={item.productId} className="bg-white/5 border border-white/10 rounded-lg p-4">
              <div className="aspect-square bg-white/5 rounded mb-3 overflow-hidden flex items-center justify-center">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-contain p-2"
                  />
                ) : (
                  <Package className="w-8 h-8 text-gray-600" />
                )}
              </div>

              <Link href={`/store/product/${item.productId}`}>
                <h3 className="font-medium text-white hover:text-[#1d54b8] mb-2 line-clamp-2 text-sm">
                  {item.name}
                </h3>
              </Link>

              <p className="text-base font-bold text-white mb-3">
                {fmt(item.price)}
              </p>

              <div className="flex gap-2">
                <Button
                  onClick={() => handleAddToCart(item)}
                  className="flex-1 bg-[#1d54b8] hover:bg-[#1d54b8]/80 text-white text-sm"
                >
                  <ShoppingBag className="w-4 h-4 me-1" />
                  {ar ? 'أضف إلى السلة' : 'Add to Cart'}
                </Button>
                <button
                  onClick={() => removeItem(item.productId)}
                  className="px-3 py-2 bg-white/5 border border-white/10 rounded text-gray-400 hover:text-red-500 hover:border-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
