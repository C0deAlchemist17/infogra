'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/providers/LanguageProvider'
import { X, Apple, Download, Smartphone } from 'lucide-react'

const DISMISS_KEY = 'infogra-app-popup-dismissed'
const APK_URL = 'https://github.com/C0deAlchemist17/infogra/releases/download/android-v0.1.4/infogra-release.apk'

export default function AppDownloadPopup() {
  const { locale } = useLanguage()
  const pathname = usePathname()
  const ar = locale === 'ar'
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (pathname === '/app') return
    if (localStorage.getItem(DISMISS_KEY)) return
    const t = setTimeout(() => setOpen(true), 2500)
    return () => clearTimeout(t)
  }, [pathname])

  if (!open) return null

  const close = () => {
    localStorage.setItem(DISMISS_KEY, '1')
    setOpen(false)
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={close}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#0a1128] p-8 text-center shadow-[0_40px_100px_-20px_rgba(29,84,184,0.6)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={close}
          aria-label={ar ? 'إغلاق' : 'Close'}
          className="absolute end-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-gray-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1d54b8] to-[#72689c]">
          <Smartphone className="h-8 w-8 text-white" />
        </div>

        <h2 className="mt-5 text-2xl font-black text-white">
          {ar ? 'حمّل تطبيقنا الآن' : 'Download our app now'}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-gray-400">
          {ar
            ? 'تسوّق منتجاتك، قارن المواصفات، وتابع طلباتك — من تطبيق INFOGRA.'
            : 'Shop products, compare specs, and track your orders — with the INFOGRA app.'}
        </p>

        <div className="mt-7 grid grid-cols-2 gap-3">
          <a
            href="/app#ios-install"
            onClick={close}
            className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-5 transition hover:border-[#b08bd1]/60 hover:bg-[#b08bd1]/10"
          >
            <Apple className="h-7 w-7 text-white" />
            <span className="text-sm font-bold text-white">{ar ? 'آيفون (iOS)' : 'iPhone (iOS)'}</span>
            <span className="text-[11px] text-gray-400">{ar ? 'إضافة للشاشة الرئيسية' : 'Add to Home Screen'}</span>
          </a>
          <a
            href={APK_URL}
            download
            className="flex flex-col items-center gap-2 rounded-2xl border border-[#1d54b8]/40 bg-[#1d54b8]/15 px-4 py-5 transition hover:border-[#4b86df] hover:bg-[#1d54b8]/25"
          >
            <Download className="h-7 w-7 text-[#7db3f0]" />
            <span className="text-sm font-bold text-white">{ar ? 'أندرويد' : 'Android'}</span>
            <span className="text-[11px] text-gray-400">APK</span>
          </a>
        </div>

        <button
          onClick={close}
          className="mt-6 text-xs text-gray-500 underline-offset-4 transition hover:text-gray-300 hover:underline"
        >
          {ar ? 'ربما لاحقًا' : 'Maybe later'}
        </button>
      </div>
    </div>
  )
}
