import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'INFOGRA — متجر التقنية',
    short_name: 'INFOGRA',
    description: 'INFOGRA tech store — shop laptops, GPUs, monitors, security systems and more.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#020919',
    theme_color: '#020919',
    dir: 'rtl',
    lang: 'ar',
    icons: [
      { src: '/assets/img/pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/assets/img/pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/assets/img/pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
