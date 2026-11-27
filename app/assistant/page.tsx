'use client'

import { useEffect } from 'react'
import { useAIAssistant } from '@/providers/AIAssistantProvider'
import { useLanguage } from '@/providers/LanguageProvider'

export default function AssistantPage() {
  const { setIsOpen } = useAIAssistant()
  const { locale } = useLanguage()
  const ar = locale === 'ar'

  useEffect(() => {
    setIsOpen(true)
  }, [setIsOpen])

  return (
    <main className="min-h-[calc(100dvh-64px)] bg-[#020919] px-4 pt-8 pb-4 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl lg:text-2xl font-bold">{ar ? 'مساعد التسوق الذكي INFOGRA' : 'INFOGRA AI Shopping Assistant'}</h1>
            <p className="mt-1 text-sm text-gray-300">
              {ar
                ? 'ابحث في مخزون INFOGRA الفعلي، قارن المنتجات المتوفرة، وأضفها إلى سلتك.'
                : 'Search real INFOGRA inventory, compare available products, and add items to your cart.'}
            </p>
          </div>
        </div>
      </div>
      {/* The AssistantWidget renders the full chat inline on this route,
          directly after this header inside <main>. */}
    </main>
  )
}
