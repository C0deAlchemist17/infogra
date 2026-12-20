'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Plus, Search, Edit, Archive, Trash2, Star, Eye } from 'lucide-react'

interface Service {
  id: string; slug: string; nameEn: string; nameAr?: string; code?: string
  categoryId: string; status: string; featured?: boolean; pricingModel: string
  priceDisplay: string; priceFixed?: number; priceStarting?: number
  priceMin?: number; priceMax?: number; updatedAt: string
}
interface Category { id: string; nameEn: string; slug: string }

const STATUS_STYLE: Record<string, string> = {
  published: 'bg-emerald-500/15 text-emerald-400',
  draft: 'bg-amber-500/15 text-amber-400',
  hidden: 'bg-white/10 text-white/50',
  archived: 'bg-red-500/15 text-red-400',
}

function priceLabel(s: Service) {
  switch (s.priceDisplay) {
    case 'exact': return `${s.priceFixed ?? '—'} EGP`
    case 'starting': return `from ${s.priceStarting ?? '—'} EGP`
    case 'range': return `${s.priceMin ?? '—'}–${s.priceMax ?? '—'} EGP`
    case 'quote': return 'Quote'
    default: return '—'
  }
}

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (status) params.set('status', status)
    const [sRes, cRes] = await Promise.all([
      fetch(`/api/admin/services?${params}`),
      fetch('/api/admin/service-categories'),
    ])
    if (sRes.ok) { const d = await sRes.json(); setServices(d.services || []) }
    else setError('Failed to load services — are you logged in?')
    if (cRes.ok) { const d = await cRes.json(); setCategories(d.categories || []) }
    setLoading(false)
  }, [search, status])

  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t) }, [load])

  const catName = (id: string) => categories.find((c) => c.id === id)?.nameEn || id

  const archive = async (id: string) => {
    if (!confirm('Archive this service?')) return
    await fetch(`/api/admin/services?id=${id}`, { method: 'DELETE' })
    load()
  }
  const remove = async (id: string) => {
    if (!confirm('Permanently delete this service? This cannot be undone.')) return
    await fetch(`/api/admin/services?id=${id}&permanent=1`, { method: 'DELETE' })
    load()
  }
  const quickPublish = async (s: Service) => {
    await fetch('/api/admin/services', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: s.id, status: s.status === 'published' ? 'hidden' : 'published' }),
    })
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Services</h1>
          <p className="text-white/50 text-sm">{services.length} services</p>
        </div>
        <Link href="/admin/services/add" className="inline-flex items-center gap-2 bg-accent-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90">
          <Plus className="w-4 h-4" /> Add Service
        </Link>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-56">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search services…"
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder:text-white/30" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white">
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="hidden">Hidden</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {error && <div className="text-red-400 text-sm">{error}</div>}

      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/5 text-white/50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Service</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Updated</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-white/40">Loading…</td></tr>
            ) : services.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-white/40">No services yet. Add your first service.</td></tr>
            ) : services.map((s) => (
              <tr key={s.id} className="hover:bg-white/5">
                <td className="px-4 py-3">
                  <div className="text-white font-medium flex items-center gap-2">
                    {s.featured && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />}
                    {s.nameEn}
                  </div>
                  <div className="text-white/40 text-xs">{s.code || s.slug}</div>
                </td>
                <td className="px-4 py-3 text-white/60">{catName(s.categoryId)}</td>
                <td className="px-4 py-3 text-white/80">{priceLabel(s)}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_STYLE[s.status] || STATUS_STYLE.draft}`}>{s.status}</span>
                </td>
                <td className="px-4 py-3 text-white/40 text-xs">{s.updatedAt?.slice(0, 10)}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <Link href={`/admin/services/${s.id}/edit`} className="p-1.5 text-white/50 hover:text-white" title="Edit"><Edit className="w-4 h-4" /></Link>
                    <button onClick={() => quickPublish(s)} className="p-1.5 text-white/50 hover:text-emerald-400" title={s.status === 'published' ? 'Unpublish' : 'Publish'}>
                      <Eye className="w-4 h-4" />
                    </button>
                    <button onClick={() => archive(s.id)} className="p-1.5 text-white/50 hover:text-amber-400" title="Archive"><Archive className="w-4 h-4" /></button>
                    <button onClick={() => remove(s.id)} className="p-1.5 text-white/50 hover:text-red-400" title="Delete"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
