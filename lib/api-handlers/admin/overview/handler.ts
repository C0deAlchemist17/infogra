import { NextRequest, NextResponse } from 'next/server'
import { JSONStorageManager } from '@/lib/importers/json-storage-manager'
import { listEntities } from '@/lib/admin/store'
import { requirePermission } from '@/lib/admin/auth-context'
import type { Service, ServiceRequest, ActivityEntry } from '@/lib/admin/types'

export async function GET(request: NextRequest) {
  const denied = await requirePermission(request, 'overview', 'view')
  if (denied) return denied
  const storage = new JSONStorageManager()
  const products = await storage.getProducts()
  const active = products.filter((p: any) => !p.deletedAt && p.status !== 'archived')
  const [services, requests, activity] = await Promise.all([
    listEntities<Service>('services'),
    listEntities<ServiceRequest>('service-requests'),
    listEntities<ActivityEntry>('activity-log'),
  ])

  const byDept: Record<string, number> = {}
  let newCount = 0, usedCount = 0, outOfStock = 0, lowStock = 0, reviewCount = 0
  for (const p of active as any[]) {
    const dept = p.department || 'other'
    byDept[dept] = (byDept[dept] || 0) + 1
    if (p.condition === 'new') newCount++
    if (p.condition !== 'new') usedCount++
    if ((p.stock ?? 0) <= 0) outOfStock++
    else if ((p.stock ?? 0) <= (p.minStock ?? 0) && (p.minStock ?? 0) > 0) lowStock++
    if (p.priceReview) reviewCount++
  }

  const reqByStatus: Record<string, number> = {}
  for (const r of requests) reqByStatus[r.status] = (reqByStatus[r.status] || 0) + 1

  return NextResponse.json({
    success: true,
    products: {
      total: products.length,
      active: active.length,
      archived: products.length - active.length,
      byDepartment: byDept,
      new: newCount,
      used: usedCount,
      outOfStock,
      lowStock,
      priceReview: reviewCount,
    },
    services: {
      total: services.length,
      published: services.filter((s) => s.status === 'published').length,
      draft: services.filter((s) => s.status === 'draft').length,
      featured: services.filter((s) => s.featured).length,
    },
    requests: {
      total: requests.length,
      byStatus: reqByStatus,
      new: requests.filter((r) => r.status === 'new').length,
      active: requests.filter((r) => !['completed', 'delivered', 'cancelled'].includes(r.status)).length,
      completed: requests.filter((r) => r.status === 'completed' || r.status === 'delivered').length,
    },
    recentActivity: activity.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 15),
  })
}
