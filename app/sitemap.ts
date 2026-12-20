import type { MetadataRoute } from 'next'
import { siteConfig } from '@/lib/navigation'
import fs from 'node:fs'
import path from 'node:path'

const staticRoutes = [
  '',
  '/about',
  '/services',
  '/projects',
  '/case-studies',
  '/portfolio',
  '/industries',
  '/team',
  '/faq',
  '/contact',
  '/search',
  '/privacy-policy',
  '/terms',
  '/app',
  '/academy',
  '/assistant',
  '/build-your-pc',
  '/store',
  '/store/computers',
  '/store/laptops',
  '/store/mobile',
  '/store/categories',
  '/store/used',
  '/store/security-systems',
  '/store/speakers',
]

function loadProducts(): any[] {
  try {
    const file = path.join(process.cwd(), 'data', 'storage', 'products.json')
    const data = JSON.parse(fs.readFileSync(file, 'utf8'))
    return data.products || []
  } catch {
    return []
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.url.replace(/\/$/, '')

  const staticPages = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : route.startsWith('/store') ? 0.8 : 0.7,
  }))

  // Canonical product URLs use the product id (unique). Products sharing a
  // slug are disambiguated by their id route, so no collisions occur.
  const seen = new Set<string>()
  const productPages = loadProducts()
    .map((p) => {
      const id = String(p.id || '').trim()
      if (!id || seen.has(id)) return null
      seen.add(id)
      return {
        url: `${baseUrl}/store/product/${encodeURIComponent(id)}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      }
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)

  return [...staticPages, ...productPages]
}
