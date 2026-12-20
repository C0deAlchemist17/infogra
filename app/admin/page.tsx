'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Package, Wrench, ClipboardList, Monitor, Laptop, Smartphone,
  AlertTriangle, Star, ArrowRight, Plus,
} from 'lucide-react'

interface Overview {
  products: {
    total: number; active: number; archived: number
    byDepartment: Record<string, number>
    new: number; used: number; outOfStock: number; lowStock: number; priceReview: number
  }
  services: { total: number; published: number; draft: number; featured: number }
  requests: { total: number; byStatus: Record<string, number>; new: number; active: number; completed: number }
  recentActivity: { id: string; at: string; actor: string; action: string; entityId: string; entityLabel?: string }[]
}

const DEPT_META: Record<string, { label: string; icon: any; color: string }> = {
  computers: { label: 'Computers', icon: Monitor, color: 'text-blue-400' },
  laptops: { label: 'Laptops', icon: Laptop, color: 'text-purple-400' },
  mobile: { label: 'Mobile', icon: Smartphone, color: 'text-emerald-400' },
  other: { label: 'Other', icon: Package, color: 'text-white/50' },
  review: { label: 'Needs Review', icon: AlertTriangle, color: 'text-amber-400' },
}

export default function AdminDashboard() {
  const [data, setData] = useState<Overview | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch('/api/admin/overview')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setError(true))
  }, [])

  const p = data?.products
  const cards = [
    { label: 'Total Products', value: p?.total, href: '/admin/products/all', icon: Package, color: 'text-accent-primary' },
    { label: 'Active', value: p?.active, href: '/admin/products/all', icon: Package, color: 'text-emerald-400' },
    { label: 'Draft / Archived', value: p ? `${p.archived}` : undefined, href: '/admin/products/archived', icon: Package, color: 'text-white/50' },
    { label: 'New', value: p?.new, href: '/admin/products/all', icon: Star, color: 'text-blue-400' },
    { label: 'Used / Refurb', value: p?.used, href: '/admin/products/all', icon: Package, color: 'text-purple-400' },
    { label: 'Out of Stock', value: p?.outOfStock, href: '/admin/products/out-of-stock', icon: AlertTriangle, color: 'text-red-400' },
    { label: 'Low Stock', value: p?.lowStock, href: '/admin/products/low-stock', icon: AlertTriangle, color: 'text-amber-400' },
    { label: 'Price Review', value: p?.priceReview, href: '/admin/products/price-management', icon: AlertTriangle, color: 'text-orange-400' },
    { label: 'Services', value: data?.services.total, href: '/admin/services', icon: Wrench, color: 'text-cyan-400' },
    { label: 'Published Services', value: data?.services.published, href: '/admin/services', icon: Wrench, color: 'text-emerald-400' },
    { label: 'Open Requests', value: data?.requests.active, href: '/admin/service-requests', icon: ClipboardList, color: 'text-blue-400' },
    { label: 'New Requests', value: data?.requests.new, href: '/admin/service-requests', icon: ClipboardList, color: 'text-amber-400' },
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Control Center</h1>
          <p className="text-white/50 text-sm">Live state of products, services and requests</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/products/add" className="inline-flex items-center gap-2 bg-accent-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90">
            <Plus className="w-4 h-4" /> Add Product
          </Link>
          <Link href="/admin/services/add" className="inline-flex items-center gap-2 bg-white/10 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/15">
            <Plus className="w-4 h-4" /> Add Service
          </Link>
        </div>
      </div>
      {error && <div className="text-red-400 text-sm">Could not load live stats — check admin session.</div>}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-accent-primary/40 transition-colors">
            <c.icon className={`w-5 h-5 ${c.color} mb-2`} />
            <div className="text-xl font-bold text-white">{c.value ?? '—'}</div>
            <div className="text-xs text-white/50">{c.label}</div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/5 border border-white/10 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4">Products by Department</h2>
          <div className="space-y-3">
            {Object.entries(p?.byDepartment || {}).map(([dept, count]) => {
              const meta = DEPT_META[dept] || { label: dept, icon: Package, color: 'text-white/50' }
              const pct = p?.active ? Math.round((count / p.active) * 100) : 0
              return (
                <div key={dept}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-white/70 flex items-center gap-2"><meta.icon className={`w-4 h-4 ${meta.color}`} />{meta.label}</span>
                    <span className="text-white/50">{count} · {pct}%</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className={`h-full ${meta.color.replace('text-', 'bg-')} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4">Service Requests by Status</h2>
          {data && Object.keys(data.requests.byStatus).length === 0 ? (
            <p className="text-white/40 text-sm">No requests yet.</p>
          ) : (
            <div className="space-y-2">
              {Object.entries(data?.requests.byStatus || {}).map(([s, n]) => (
                <div key={s} className="flex justify-between text-sm">
                  <span className="text-white/60 capitalize">{s.replace(/-/g, ' ')}</span>
                  <span className="text-white font-medium">{n}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-semibold">Recent Activity</h2>
          <Link href="/admin/activity" className="text-xs text-accent-primary hover:underline flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></Link>
        </div>
        {data?.recentActivity.length ? (
          <div className="space-y-2">
            {data.recentActivity.map((a) => (
              <div key={a.id} className="flex items-center justify-between text-sm py-1.5 border-b border-white/5 last:border-0">
                <span className="text-white/70"><span className="text-accent-primary font-mono text-xs me-2">{a.action}</span>{a.entityLabel || a.entityId}</span>
                <span className="text-white/30 text-xs">{a.actor} · {a.at.slice(0, 16).replace('T', ' ')}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-white/40 text-sm">No activity recorded yet.</p>
        )}
      </div>
    </div>
  )
}
