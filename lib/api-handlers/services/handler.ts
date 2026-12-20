import { NextRequest, NextResponse } from 'next/server'
import { listEntities } from '@/lib/admin/store'
import type { Service, ServiceCategory } from '@/lib/admin/types'

// Public service catalog — published services grouped by visible categories.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const categorySlug = searchParams.get('category')
  const [services, categories] = await Promise.all([
    listEntities<Service>('services'),
    listEntities<ServiceCategory>('service-categories'),
  ])

  const visibleCats = categories.filter((c) => c.visible !== false)
  const catById = new Map(visibleCats.map((c) => [c.id, c]))
  const catBySlug = new Map(visibleCats.map((c) => [c.slug, c]))

  let published = services.filter((s) => s.status === 'published' && !s.deletedAt)
  if (categorySlug) {
    const cat = catBySlug.get(categorySlug)
    published = cat ? published.filter((s) => s.categoryId === cat.id) : []
  }

  const result = published
    .sort((a, b) => Number(b.featured || 0) - Number(a.featured || 0) || a.nameEn.localeCompare(b.nameEn))
    .map((s) => ({
      id: s.id,
      slug: s.slug,
      nameEn: s.nameEn,
      nameAr: s.nameAr,
      code: s.code,
      categoryId: s.categoryId,
      category: catById.get(s.categoryId)?.nameEn || s.categoryId,
      categorySlug: catById.get(s.categoryId)?.slug,
      deviceType: s.deviceType,
      shortDescription: s.shortDescription,
      description: s.description,
      pricingModel: s.pricingModel,
      priceFixed: s.priceFixed,
      priceStarting: s.priceStarting,
      priceMin: s.priceMin,
      priceMax: s.priceMax,
      priceDisplay: s.priceDisplay,
      currency: s.currency,
      estimatedDurationMin: s.estimatedDurationMin,
      estimatedDurationMax: s.estimatedDurationMax,
      appointmentRequired: s.appointmentRequired,
      walkInAccepted: s.walkInAccepted,
      warrantyAvailable: s.warrantyAvailable,
      warrantyDuration: s.warrantyDuration,
      images: s.images,
      mainImage: s.mainImage,
      featured: s.featured,
      tags: s.tags,
      faq: s.faq,
    }))

  return NextResponse.json({
    success: true,
    services: result,
    categories: visibleCats.sort((a, b) => a.order - b.order).map((c) => ({
      id: c.id, nameEn: c.nameEn, nameAr: c.nameAr, slug: c.slug,
      description: c.description, icon: c.icon, image: c.image, order: c.order,
    })),
  })
}
