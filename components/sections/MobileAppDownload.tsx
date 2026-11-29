'use client'

import { motion } from 'framer-motion'
import { Download, Smartphone } from 'lucide-react'
import { useScrollTrigger } from '@/hooks/useScrollTrigger'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/providers/LanguageProvider'

const MobileAppDownload = () => {
  const { elementRef, hasBeenVisible } = useScrollTrigger({ threshold: 0.1, triggerOnce: true })
  const { locale, isRTL } = useLanguage()
  const isArabic = locale === 'ar'

  return (
    <section ref={elementRef} id="mobile-app" className="relative overflow-hidden py-20 md:py-28">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={hasBeenVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
          className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#0b1830] via-[#111c35] to-[#17233b] p-7 shadow-2xl md:p-12"
          dir={isRTL ? 'rtl' : 'ltr'}
        >
          <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-36 -left-12 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />

          <div className="relative grid items-center gap-10 md:grid-cols-[1fr_auto] md:gap-16">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm font-semibold text-cyan-100">
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                {isArabic ? 'تطبيق INFOGRA للأندرويد' : 'INFOGRA for Android'}
              </div>
              <h2 className="mb-4 text-3xl font-bold leading-tight text-white md:text-5xl">
                {isArabic ? 'كل خدماتنا، في جيبك' : 'Everything INFOGRA, in your pocket'}
              </h2>
              <p className="mb-8 max-w-xl text-base leading-7 text-slate-300 md:text-lg">
                {isArabic
                  ? 'تسوّق المنتجات، تواصل مع مساعدنا الذكي، واطلب صيانة أجهزتك أو تابع طلبك بسهولة من تطبيقنا.'
                  : 'Shop products, chat with our assistant, and request or follow up on device maintenance right from the app.'}
              </p>
              <Button asChild size="lg" className="h-12 rounded-xl bg-cyan-300 px-6 font-bold text-slate-950 hover:bg-cyan-200">
                <a href="/downloads/infogra-release.apk" download>
                  <Download className={`h-5 w-5 ${isRTL ? 'ml-2' : 'mr-2'}`} aria-hidden="true" />
                  {isArabic ? 'تحميل تطبيق أندرويد' : 'Download Android APK'}
                </a>
              </Button>
              <p className="mt-4 text-sm text-slate-400">
                {isArabic
                  ? 'Android · الإصدار 0.1.2 · قد يطلب جهازك تأكيد تثبيت التطبيق.'
                  : 'Android · Version 0.1.2 · Your device may ask you to confirm installation.'}
              </p>
            </div>

            <div className="mx-auto flex h-48 w-48 items-center justify-center rounded-[2.5rem] border border-white/15 bg-white/[0.06] shadow-[0_0_80px_rgba(34,211,238,0.12)] md:h-56 md:w-56">
              <div className="flex h-32 w-32 items-center justify-center rounded-[2rem] border border-cyan-200/20 bg-gradient-to-br from-cyan-300/20 to-blue-500/20 md:h-40 md:w-40">
                <Smartphone className="h-16 w-16 text-cyan-100 md:h-20 md:w-20" strokeWidth={1.4} aria-hidden="true" />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default MobileAppDownload
