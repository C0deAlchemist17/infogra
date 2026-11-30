'use client'

import { motion } from 'framer-motion'
import { useScrollTrigger } from '@/hooks/useScrollTrigger'
import { Button } from '@/components/ui/button'
import { Code, Palette, PenTool, GraduationCap, ArrowRight, ArrowLeft, MessageCircle } from 'lucide-react'
import Link from 'next/link'
import { useLanguage } from '@/providers/LanguageProvider'
import { siteConfig } from '@/lib/navigation'

const WHATSAPP = siteConfig.whatsapp

const courses = [
  { icon: Code, title: 'Web Development', titleAr: 'تطوير المواقع', price: '499', desc: 'From zero to your first paying client', descAr: 'من الصفر لأول عميل يدفع لك' },
  { icon: Palette, title: 'Graphic Design', titleAr: 'التصميم الجرافيكي', price: '399', desc: 'Designs people stop scrolling for', descAr: 'تصاميم الناس بتقف عندها' },
  { icon: PenTool, title: 'UI/UX Design', titleAr: 'تصميم UI/UX', price: '449', desc: 'Apps people love to use', descAr: 'تطبيقات الناس بتحبها' },
]

const AcademyPreview = () => {
  const { elementRef, hasBeenVisible } = useScrollTrigger({ threshold: 0.1, triggerOnce: true })
  const { locale, isRTL } = useLanguage()
  const isAr = locale === 'ar'

  return (
    <section ref={elementRef} className="relative overflow-hidden py-20 md:py-28">
      <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-blue-600/10 blur-3xl" />
      <div className="container relative mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={hasBeenVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
          className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#0b1830] via-[#101c38] to-[#141f3a] p-7 shadow-2xl md:p-12"
          dir={isRTL ? 'rtl' : 'ltr'}
        >
          <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-12 h-72 w-72 rounded-full bg-purple-600/15 blur-3xl" />

          <div className="relative">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 py-2 text-sm font-semibold text-emerald-200">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              {isAr ? 'أكاديمية INFOGRA' : 'INFOGRA Academy'}
            </div>
            <h2 className="mb-4 max-w-3xl text-3xl font-bold leading-tight text-white md:text-5xl">
              {isAr
                ? 'اتعلم مهارة بتغير حياتك — بأقل سعر في السوق'
                : 'Learn a skill that changes your life — at the lowest price in the market'}
            </h2>
            <p className="mb-10 max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
              {isAr
                ? 'دورات عملية في تطوير المواقع والتصميم الجرافيكي و UI/UX بإرشاد خبراء شغالين في المجال. سجّل على واتساب في دقايق.'
                : 'Practical courses in web development, graphic design, and UI/UX mentored by working professionals. Enroll on WhatsApp in minutes.'}
            </p>

            <div className="mb-10 grid gap-4 sm:grid-cols-3">
              {courses.map((course) => (
                <div key={course.title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <course.icon className="h-6 w-6 text-cyan-300" aria-hidden="true" />
                    <span className="text-xl font-black text-white">{course.price} <span className="text-xs font-semibold text-emerald-300">EGP</span></span>
                  </div>
                  <div className="font-bold text-white">{isAr ? course.titleAr : course.title}</div>
                  <div className="mt-1 text-xs text-slate-400">{isAr ? course.descAr : course.desc}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Button asChild size="lg" className="h-12 rounded-xl bg-cyan-300 px-7 font-bold text-slate-950 hover:bg-cyan-200">
                <Link href="/academy">
                  {isAr ? 'شوف الدورات' : 'Explore courses'}
                  {isRTL ? <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> : <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />}
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-xl border-white/15 px-7 text-white hover:bg-white/10">
                <a
                  href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(isAr ? 'مرحبًا، أريد الالتحاق بأكاديمية INFOGRA.' : 'Hello, I want to enroll in INFOGRA Academy.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="mr-2 h-5 w-5" aria-hidden="true" />
                  {isAr ? 'سجّل على واتساب' : 'Enroll on WhatsApp'}
                </a>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default AcademyPreview
