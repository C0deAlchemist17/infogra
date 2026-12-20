'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Edit, Trash2, ArrowUp, ArrowDown, X } from 'lucide-react'

interface Category {
  id: string; nameEn: string; nameAr?: string; slug: string
  description?: string; icon?: string; image?: string
  order: number; visible: boolean
}

const EMPTY = { nameEn: '', nameAr: '', slug: '', description: '', icon: '', image: '', order: 0, visible: true }

export default function ServiceCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Category | 'new' | null>(null)
  const [form, setForm] = useState<any>(EMPTY)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/service-categories')
    if (res.ok) { const d = await res.json(); setCategories(d.categories || []) }
    else setError('Failed to load — are you logged in?')
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const startEdit = (c: Category | 'new') => {
    setEditing(c)
    setForm(c === 'new' ? { ...EMPTY, order: categories.length + 1 } : { ...c })
    setError('')
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = { ...form, order: Number(form.order) || 0 }
    const res = await fetch('/api/admin/service-categories', {
      method: editing === 'new' ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing === 'new' ? payload : { id: (editing as Category).id, ...payload }),
    })
    if (!res.ok) { const d = await res.json(); setError(d.error || 'Save failed'); return }
    setEditing(null); load()
  }

  const toggleVisible = async (c: Category) => {
    await fetch('/api/admin/service-categories', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: c.id, visible: !c.visible }),
    })
    load()
  }

  const input = 'w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30'
  const label = 'block text-xs font-medium text-white/50 mb-1'

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Service Categories</h1>
          <p className="text-white/50 text-sm">{categories.length} categories</p>
        </div>
        <button onClick={() => startEdit('new')} className="inline-flex items-center gap-2 bg-accent-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90">
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      {error && !editing && <div className="text-red-400 text-sm">{error}</div>}

      {editing && (
        <form onSubmit={save} className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-white font-semibold">{editing === 'new' ? 'New Category' : 'Edit Category'}</h2>
            <button type="button" onClick={() => setEditing(null)} className="text-white/50 hover:text-white"><X className="w-5 h-5" /></button>
          </div>
          {error && <div className="text-red-400 text-sm">{error}</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className={label}>Name (English) *</label><input className={input} value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} required /></div>
            <div><label className={label}>Name (Arabic)</label><input className={input} dir="rtl" value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} /></div>
            <div><label className={label}>Slug</label><input className={input} value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto if empty" /></div>
            <div><label className={label}>Order</label><input className={input} type="number" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} /></div>
            <div><label className={label}>Icon (lucide name or emoji)</label><input className={input} value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} /></div>
            <div><label className={label}>Image URL</label><input className={input} value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} /></div>
          </div>
          <div><label className={label}>Description</label><input className={input} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <label className="flex items-center gap-2 text-sm text-white/70"><input type="checkbox" checked={form.visible} onChange={(e) => setForm({ ...form, visible: e.target.checked })} /> Visible on website</label>
          <button type="submit" className="bg-accent-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90">Save</button>
        </form>
      )}

      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/5 text-white/50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">#</th>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Slug</th>
              <th className="px-4 py-3 font-medium">Visible</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? <tr><td colSpan={5} className="px-4 py-8 text-center text-white/40">Loading…</td></tr>
              : categories.map((c) => (
                <tr key={c.id} className="hover:bg-white/5">
                  <td className="px-4 py-3 text-white/40">{c.order}</td>
                  <td className="px-4 py-3 text-white">{c.nameEn}{c.nameAr && <span className="text-white/40 text-xs ms-2" dir="rtl">{c.nameAr}</span>}</td>
                  <td className="px-4 py-3 text-white/50 font-mono text-xs">{c.slug}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleVisible(c)} className={`text-xs px-2 py-0.5 rounded-full ${c.visible ? 'bg-emerald-500/15 text-emerald-400' : 'bg-white/10 text-white/40'}`}>
                      {c.visible ? 'visible' : 'hidden'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => startEdit(c)} className="p-1.5 text-white/50 hover:text-white"><Edit className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
