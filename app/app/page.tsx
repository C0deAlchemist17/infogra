'use client'

import { useLanguage } from '@/providers/LanguageProvider'
import {
  Smartphone, ShoppingBag, Search, Cpu, Bot, ShieldCheck, Package,
  ArrowLeft, Sparkles, Bell, Download,
} from 'lucide-react'

const FEATURES = [
  { icon: ShoppingBag, ar: 'تسوّق آلاف المنتجات', en: 'Shop thousands of products' },
  { icon: Search, ar: 'ابحث وقارن المواصفات بسهولة', en: 'Search & compare specs easily' },
  { icon: Cpu, ar: 'ابنِ جهاز الكمبيوتر الخاص بك', en: 'Build your own PC' },
  { icon: Package, ar: 'اكتشف المنتجات المستعملة والجديدة', en: 'Discover new & used products' },
  { icon: ShieldCheck, ar: 'استكشف أنظمة المراقبة والأمان', en: 'Explore security & surveillance' },
  { icon: Bot, ar: 'اسأل مساعد INFOGRA الذكي', en: 'Ask the INFOGRA AI assistant' },
  { icon: Bell, ar: 'تابع سلة مشترياتك وطلباتك', en: 'Track your cart & orders' },
]

const PREVIEW_CATS = [
  { ar: 'لابتوبات', en: 'Laptops', icon: '💻' },
  { ar: 'موبايلات', en: 'Phones', icon: '📱' },
  { ar: 'كروت شاشة', en: 'Graphics Cards', icon: '🎮' },
  { ar: 'شاشات', en: 'Monitors', icon: '🖥️' },
  { ar: 'مراقبة وأمان', en: 'Security', icon: '🔒' },
  { ar: 'مكبرات صوت', en: 'Speakers', icon: '🔊' },
]

export default function AppComingSoonPage() {
  const { locale } = useLanguage()
  const ar = locale === 'ar'

  return (
    <div dir={ar ? 'rtl' : 'ltr'} className="relative min-h-screen overflow-hidden bg-[#020919] text-white">
      {/* ambient glows */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 start-1/4 h-96 w-96 rounded-full bg-[#1d54b8]/25 blur-[120px]" />
        <div className="absolute top-1/3 -end-20 h-80 w-80 rounded-full bg-[#72689c]/20 blur-[110px]" />
        <div className="absolute bottom-0 start-10 h-72 w-72 rounded-full bg-[#b08bd1]/15 blur-[100px]" />
      </div>

      {/* nav */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1d54b8] to-[#72689c] text-lg font-black">I</div>
          <span className="text-xl font-bold tracking-wide">INFOGRA</span>
        </div>
        <a href="/" className="rounded-full border border-white/10 px-5 py-2 text-sm text-gray-300 transition hover:border-[#1d54b8] hover:text-white">
          {ar ? 'الموقع' : 'Website'}
        </a>
      </header>

      {/* hero */}
      <main className="relative z-10 mx-auto grid max-w-6xl items-center gap-14 px-6 pb-24 pt-10 lg:grid-cols-2 lg:pt-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#b08bd1]/40 bg-[#b08bd1]/10 px-4 py-1.5 text-sm font-medium text-[#cbb3e6]">
            <Sparkles className="h-4 w-4" />
            {ar ? 'متاح للتحميل' : 'Available Now'}
          </span>
          <h1 className="mt-6 text-4xl font-black leading-tight md:text-6xl">
            {ar ? 'تطبيق INFOGRA' : 'INFOGRA App'}
            <span className="mt-2 block bg-gradient-to-l from-[#4b86df] via-[#72689c] to-[#b08bd1] bg-clip-text text-transparent">
              {ar ? 'حمّله الآن' : 'Download Now'}
            </span>
          </h1>
          <p className="mt-4 text-2xl font-bold text-white md:text-3xl">
            {ar ? 'كل عالم INFOGRA في تطبيق واحد.' : 'Your whole INFOGRA world in one app.'}
          </p>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-gray-400 md:text-lg">
            {ar
              ? 'تسوّق منتجاتك، قارن المواصفات، جمّع جهازك بنفسك، واستمتع بمساعدك الذكي — كل ده من تطبيق INFOGRA.'
              : 'Shop products, compare specs, build your own PC, and enjoy your smart assistant — all from the INFOGRA app.'}
          </p>

          <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <a
              href="https://github.com/C0deAlchemist17/infogra/releases/download/android-v0.1.4/infogra-release.apk"
              download
              className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-l from-[#1d54b8] to-[#72689c] px-7 py-3.5 text-base font-bold text-white shadow-[0_10px_40px_-10px_rgba(29,84,184,0.7)] transition hover:brightness-110"
            >
              <Download className="h-5 w-5" />
              {ar ? 'تحميل تطبيق أندرويد (APK)' : 'Download Android App (APK)'}
            </a>
            <a
              href="#ios-install"
              className="inline-flex items-center gap-2.5 rounded-full border border-[#b08bd1]/50 bg-[#b08bd1]/10 px-7 py-3.5 text-base font-bold text-[#d9c8f2] transition hover:bg-[#b08bd1]/20"
            >
              <Smartphone className="h-5 w-5" />
              {ar ? 'نسخة iPhone (iOS) — إضافة للشاشة الرئيسية' : 'iPhone (iOS) — Add to Home Screen'}
            </a>
            <p className="text-xs leading-relaxed text-gray-500">
              {ar
                ? 'ملف APK مباشر — فعّل "التثبيت من مصادر غير معروفة" عند أول تشغيل.'
                : 'Direct APK file — allow "install from unknown sources" on first launch.'}
            </p>
          </div>

          {/* phone mockup */}
          <div className="mt-10 lg:hidden">
            <PhoneMock ar={ar} />
          </div>

          {/* features */}
          <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <div key={f.en} className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 backdrop-blur">
                <f.icon className="h-5 w-5 shrink-0 text-[#4b86df]" />
                <span className="text-sm text-gray-200">{ar ? f.ar : f.en}</span>
              </div>
            ))}
          </div>

          {/* category preview */}
          <div className="mt-10">
            <p className="mb-4 text-sm font-medium text-gray-400">{ar ? 'فئات المتجر' : 'Store categories'}</p>
            <div className="flex flex-wrap gap-2">
              {PREVIEW_CATS.map((c) => (
                <span key={c.en} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-200">
                  {c.icon} {ar ? c.ar : c.en}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* desktop phone mockup */}
        <div className="hidden justify-center lg:flex">
          <PhoneMock ar={ar} large />
        </div>
      </main>

      {/* iOS install steps */}
      <section id="ios-install" className="relative z-10 mx-auto max-w-3xl scroll-mt-10 px-6 pb-20">
        <div className="rounded-3xl border border-[#b08bd1]/25 bg-white/[0.03] p-8 backdrop-blur">
          <h2 className="text-2xl font-black text-white">
            {ar ? 'تثبيت INFOGRA على iPhone — ك تطبيق' : 'Install INFOGRA on iPhone — as an App'}
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            {ar
              ? 'لا حاجة لـ App Store — أضف الموقع إلى شاشتك الرئيسية وسيعمل كتطبيق كامل.'
              : 'No App Store needed — add the site to your home screen and it works as a full app.'}
          </p>
          <ol className="mt-6 space-y-4">
            {[
              {
                ar: 'افتح infogra.tech في متصفح Safari على iPhone (Safari فقط — وليس Chrome).',
                en: 'Open infogra.tech in Safari on your iPhone (Safari only — not Chrome).',
              },
              {
                ar: 'اضغط زر المشاركة Share في أسفل Safari.',
                en: 'Tap the Share button at the bottom of Safari.',
              },
              {
                ar: 'اختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).',
                en: 'Choose "Add to Home Screen" (إضافة إلى الشاشة الرئيسية).',
              },
              {
                ar: 'اضغط "إضافة" — سيظهر تطبيق INFOGRA على شاشتك الرئيسية ويعمل بملء الشاشة.',
                en: 'Tap "Add" — the INFOGRA app appears on your home screen and runs full-screen.',
              },
            ].map((s, i) => (
              <li key={i} className="flex items-start gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#72689c] to-[#b08bd1] text-sm font-black text-white">
                  {i + 1}
                </span>
                <p className="pt-1 text-sm leading-relaxed text-gray-300 md:text-base">{ar ? s.ar : s.en}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-xs leading-relaxed text-gray-400">
            {ar
              ? 'ملاحظة: على أندرويد، المتصفح سيعرض زر "تثبيت التطبيق" تلقائيًا — أو حمّل ملف APK من الزر أعلاه.'
              : 'Note: on Android, the browser shows an "Install app" prompt automatically — or download the APK using the button above.'}
          </p>
        </div>
      </section>

      {/* Android install steps */}
      <section id="android-install" className="relative z-10 mx-auto max-w-3xl scroll-mt-10 px-6 pb-20">
        <div className="rounded-3xl border border-[#4b86df]/25 bg-white/[0.03] p-8 backdrop-blur">
          <h2 className="text-2xl font-black text-white">
            {ar ? 'كيفية تثبيت تطبيق INFOGRA على أندرويد' : 'How to install INFOGRA on Android'}
          </h2>
          <ol className="mt-6 space-y-4">
            {[
              {
                ar: 'اضغط زر "تحميل تطبيق أندرويد (APK)" في أعلى هذه الصفحة.',
                en: 'Tap the "Download Android App (APK)" button at the top of this page.',
              },
              {
                ar: 'افتح ملف APK المحمّل من إشعارات التنزيل أو مجلد Downloads.',
                en: 'Open the downloaded APK from your notifications or Downloads folder.',
              },
              {
                ar: 'إذا طلب الهاتف السماح، فعّل "التثبيت من مصادر غير معروفة" لهذا المتصفح/الملف.',
                en: 'If prompted, allow "install from unknown sources" for the browser/file.',
              },
              {
                ar: 'اضغط "تثبيت" — وسيظهر تطبيق INFOGRA في قائمة تطبيقاتك.',
                en: 'Tap "Install" — INFOGRA will appear in your apps list.',
              },
            ].map((s, i) => (
              <li key={i} className="flex items-start gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1d54b8] to-[#4b86df] text-sm font-black text-white">
                  {i + 1}
                </span>
                <p className="pt-1 text-sm leading-relaxed text-gray-300 md:text-base">{ar ? s.ar : s.en}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-xs leading-relaxed text-gray-400">
            {ar
              ? 'ملاحظة: ملف APK موقّع بمفتاح تصحيح (debug) — آمن للتثبيت، لكن قد يعرض المتجر تحذير أمان عامًا.'
              : 'Note: the APK is debug-signed — safe to install, but the store may show a generic security warning.'}
          </p>
        </div>
      </section>

      {/* footer */}
      <footer className="relative z-10 border-t border-white/5 py-10 text-center">
        <p className="text-sm text-gray-500">
          {ar ? 'نسخة Android APK متاحة الآن — وعلى iPhone أضف الموقع إلى الشاشة الرئيسية كتطبيق.' : 'Android APK available now — on iPhone, add the site to your home screen as an app.'}
        </p>
        <p className="mt-2 text-xs text-gray-600">© {new Date().getFullYear()} INFOGRA</p>
      </footer>
    </div>
  )
}

function PhoneMock({ ar, large = false }: { ar: boolean; large?: boolean }) {
  const w = large ? 'w-72' : 'w-56'
  return (
    <div className={`relative mx-auto ${w} rounded-[2.2rem] border border-white/15 bg-[#0a1128] p-2 shadow-[0_30px_80px_-20px_rgba(29,84,184,0.45)]`}>
      <div className="overflow-hidden rounded-[1.8rem] bg-[#020919]">
        {/* status bar */}
        <div className="flex items-center justify-between px-4 pt-3 text-[10px] text-gray-400">
          <span>9:41</span>
          <div className="h-4 w-16 rounded-full bg-black" />
          <span>●●●</span>
        </div>
        {/* app header */}
        <div className="flex items-center justify-between px-4 pb-2 pt-4">
          <span className="text-sm font-black tracking-wide text-white">INFOGRA</span>
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1d54b8]/30">
            <Smartphone className="h-3.5 w-3.5 text-[#7db3f0]" />
          </div>
        </div>
        {/* search */}
        <div className="mx-3 rounded-xl bg-white/5 px-3 py-2 text-[11px] text-gray-500">
          {ar ? 'ابحث عن المنتجات...' : 'Search products...'}
        </div>
        {/* category chips */}
        <div className="flex gap-1.5 overflow-hidden px-3 pt-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`h-6 shrink-0 rounded-full ${i === 0 ? 'bg-[#1d54b8]' : 'bg-white/10'}`} style={{ width: 44 + i * 10 }} />
          ))}
        </div>
        {/* product cards */}
        <div className="grid grid-cols-2 gap-2 p-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl bg-white/5 p-2">
              <div className="mb-2 flex h-14 items-center justify-center rounded-lg bg-gradient-to-br from-[#1d54b8]/30 to-[#72689c]/20 text-lg">
                {['💻', '📱', '🎮', '🖥️'][i]}
              </div>
              <div className="h-1.5 w-3/4 rounded bg-white/20" />
              <div className="mt-1 h-1.5 w-1/2 rounded bg-[#4b86df]/60" />
            </div>
          ))}
        </div>
        {/* bottom nav */}
        <div className="flex items-center justify-around border-t border-white/5 px-2 py-3">
          {[ShoppingBag, Search, Cpu, Bot].map((Icon, i) => (
            <Icon key={i} className={`h-4 w-4 ${i === 0 ? 'text-[#4b86df]' : 'text-gray-500'}`} />
          ))}
        </div>
      </div>
    </div>
  )
}
