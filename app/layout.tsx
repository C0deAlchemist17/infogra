import type { Metadata, Viewport } from 'next'
import { Inter, Noto_Sans_Arabic } from 'next/font/google'
import { Suspense } from 'react'
import './globals.css'
import dynamic from 'next/dynamic'
import StudioHeader from '@/components/layout/StudioHeader'
import StudioFooter from '@/components/layout/StudioFooter'
import AppProviders from '@/components/providers/AppProviders'
import GlobalErrorBoundary from '@/components/providers/GlobalErrorBoundary'
import { LanguageProvider } from '@/providers/LanguageProvider'
import LoadingScreen from '@/components/loading/LoadingScreen'
import { siteConfig } from '@/lib/navigation'
import { CartProvider } from '@/lib/store/cart-context'
import { WishlistProvider } from '@/lib/store/wishlist-context'
import ServiceWorkerRegistrar from '@/components/providers/ServiceWorkerRegistrar'
import AppDownloadPopup from '@/components/layout/AppDownloadPopup'

const AssistantWidget = dynamic(() => import('@/components/ai/AssistantWidget'), {
  ssr: false,
  loading: () => null,
})

const GlobalThreeScene = dynamic(() => import('@/components/three/BackgroundWrapper'), {
  ssr: false,
  loading: () => null,
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'optional',
})

const notoSansArabic = Noto_Sans_Arabic({
  subsets: ['arabic'],
  variable: '--font-arabic',
  display: 'optional',
})

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: 'Infogra - Digital Experience Architects | Premium Web Design & Development',
    template: '%s | Infogra',
  },
  description: 'Infogra architects premium digital experiences where innovative design meets powerful development. We craft strategic web solutions, e-commerce platforms, and brand identities that drive business growth.',
  keywords: ['web design', 'web development', 'graphic design', 'digital marketing', 'UI/UX design', 'brand identity', 'e-commerce', 'Next.js development', 'React development', 'Three.js 3D', 'Egypt'],
  authors: [{ name: 'Infogra', url: siteConfig.url }],
  creator: 'Infogra',
  publisher: 'Infogra',
  robots: { index: true, follow: true },
  icons: {
    icon: '/assets/img/favicon.png',
    shortcut: '/assets/img/favicon.png',
    apple: '/assets/img/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'INFOGRA',
  },
  openGraph: {
    title: 'Infogra - Digital Experience Architects',
    description: 'We architect digital experiences where innovative design meets powerful development.',
    url: siteConfig.url,
    siteName: 'Infogra',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Infogra' }],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Infogra - Digital Experience Architects',
    description: 'We architect digital experiences where innovative design meets powerful development.',
    images: ['/og-image.jpg'],
  },
}

export const viewport: Viewport = {
  themeColor: '#020919',
  width: 'device-width',
  initialScale: 1,
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'INFOGRA',
  url: siteConfig.url,
  logo: `${siteConfig.url}/assets/img/MY LOGO 002.png`,
  description: 'Digital Experience Architects - Premium Web Design & Development',
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: siteConfig.mobile,
    email: siteConfig.email,
    contactType: 'customer service',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className="scroll-smooth" suppressHydrationWarning>
      <body className={`${inter.variable} ${notoSansArabic.variable} font-sans antialiased bg-[#0a0a1a] text-white relative`} style={{ minHeight: '100vh', direction: 'rtl', fontFamily: 'var(--font-arabic), var(--font-inter), system-ui, sans-serif' }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <ServiceWorkerRegistrar />

        {/* Loading Screen disabled - causing grey flashing issue */}
        {/* <LoadingScreen /> */}

        {/* Global 3D Background - Disabled for ultra-fast loading */}
        {/* <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
          <Suspense fallback={null}>
            <GlobalThreeScene />
          </Suspense>
        </div> */}
        
        <div className="min-h-screen flex flex-col relative z-10">
          <LanguageProvider>
            <CartProvider>
              <WishlistProvider>
                <StudioHeader />
                <main className="flex-grow">
                  <GlobalErrorBoundary>
                    <AppProviders>
                      {children}
                      {/* AssistantWidget - Loaded on demand for performance */}
                      <Suspense fallback={null}>
                        <AssistantWidget />
                      </Suspense>
                    </AppProviders>
                  </GlobalErrorBoundary>
                </main>
                <StudioFooter />
                <AppDownloadPopup />
              </WishlistProvider>
            </CartProvider>
          </LanguageProvider>
        </div>
      </body>
    </html>
  )
}