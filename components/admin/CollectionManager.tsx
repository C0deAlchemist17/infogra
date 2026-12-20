'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Edit, Trash2, X, Search } from 'lucide-react'

export interface Field {
  name: string
  label: string
  type?: 'text' | 'textarea' | 'number' | 'select' | 'checkbox' | 'multiselect' | 'json'
  options?: { value: string; label: string }[]
  placeholder?: string
  required?: boolean
}

interface Props {
  title: string
  subtitle?: string
  apiPath: string
  columns: { key: string; label: string; render?: (row: any) => React.ReactNode }[]
  fields: Field[]
  searchKeys?: string[]
  onExtraActions?: (row: any, reload: () => void) => React.ReactNode
}

export default function CollectionManager({ title, subtitle, apiPath, columns, fields, searchKeys, onExtraActions }: Props) {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<any | 'new' | null>(null)
  const [form, setForm] = useState<Record<string, any>>({})
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const res = await fetch(apiPath)
    if (res.ok) { const d = await res.json(); setItems(d.items || d.categories || d.filters || []) }
    else setError('Failed to load — check permissions.')
    setLoading(false)
  }, [apiPath])
  useEffect(() => { load() }, [load])

  const filtered = items.filter((it) => {
    if (!search) return true
    const keys = searchKeys || columns.map((c) => c.key)
    return keys.some((k) => String(it[k] ?? '').toLowerCase().includes(search.toLowerCase()))
  })

  const startEdit = (it: any | 'new') => {
    setEditing(it); setError('')
    const init: Record<string, any> = {}
    for (const f of fields) {
      const v = it === 'new' ? undefined : it[f.name]
      init[f.name] = f.type === 'multiselect' ? (Array.isArray(v) ? v.join(',') : '')
        : f.type === 'checkbox' ? !!v
        : v ?? ''
    }
    setForm(init)
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload: any = {}
    for (const f of fields) {
      let v = form[f.name]
      if (f.type === 'multiselect') v = String(v || '').split(',').map((s) => s.trim()).filter(Boolean)
      if (f.type === 'checkbox') v = !!v
      if (f.type === 'number') v = v === '' ? undefined : Number(v)
      if (v !== '' && v !== undefined) payload[f.name] = v
    }
    const res = await fetch(apiPath, {
      method: editing === 'new' ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing === 'new' ? payload : { id: editing.id, ...payload }),
    })
    const d = await res.json()
    if (!res.ok) { setError(d.error || 'Save failed'); return }
    setEditing(null); load()
  }

  const remove = async (it: any, permanent = false) => {
    const msg = permanent ? 'Permanently delete? This cannot be undone.' : 'Archive this item?'
    if (!confirm(msg)) return
    await fetch(`${apiPath}?id=${it.id}${permanent ? '&permanent=1' : ''}`, { method: 'DELETE' })
    load()
  }

  const input = 'w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30'
  const label = 'block text-xs font-medium text-white/50 mb-1'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          {subtitle && <p className="text-white/50 text-sm">{subtitle} · {items.length} total</p>}
        </div>
        <button onClick={() => startEdit('new')} className="inline-flex items-center gap-2 bg-accent-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90">
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…"
          className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder:text-white/30" />
      </div>

      {error && !editing && <div className="text-red-400 text-sm">{error}</div>}

      {editing && (
        <form onSubmit={save} className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-white font-semibold">{editing === 'new' ? 'New' : 'Edit'}</h2>
            <button type="button" onClick={() => setEditing(null)} className="text-white/50 hover:text-white"><X className="w-5 h-5" /></button>
          </div>
          {error && <div className="text-red-400 text-sm">{error}</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map((f) => (
              <div key={f.name} className={f.type === 'textarea' || f.type === 'json' ? 'md:col-span-2' : ''}>
                <label className={label}>{f.label}{f.required && ' *'}</label>
                {f.type === 'select' ? (
                  <select className={input} value={form[f.name] ?? ''} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} required={f.required}>
                    <option value="">—</option>
                    {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : f.type === 'checkbox' ? (
                  <label className="flex items-center gap-2 text-sm text-white/70 pt-2"><input type="checkbox" checked={!!form[f.name]} onChange={(e) => setForm({ ...form, [f.name]: e.target.checked })} /> Enabled</label>
                ) : f.type === 'textarea' || f.type === 'json' ? (
                  <textarea className={`${input} min-h-20 font-mono text-xs`} value={form[f.name] ?? ''} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} placeholder={f.placeholder} />
                ) : (
                  <input className={input} type={f.type === 'number' ? 'number' : 'text'} value={form[f.name] ?? ''} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} placeholder={f.placeholder} required={f.required} />
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="submit" className="bg-accent-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90">Save</button>
            <button type="button" onClick={() => setEditing(null)} className="text-white/60 px-4 py-2 text-sm">Cancel</button>
          </div>
        </form>
      )}

      <div className="bg-white/5 border border-white/10 rounded-xl overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead className="bg-white/5 text-white/50 text-left">
            <tr>{columns.map((c) => <th key={c.key} className="px-4 py-3 font-medium">{c.label}</th>)}<th className="px-4 py-3 font-medium text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? <tr><td colSpan={columns.length + 1} className="px-4 py-8 text-center text-white/40">Loading…</td></tr>
              : filtered.length === 0 ? <tr><td colSpan={columns.length + 1} className="px-4 py-8 text-center text-white/40">No items</td></tr>
              : filtered.map((it) => (
                <tr key={it.id} className="hover:bg-white/5">
                  {columns.map((c) => <td key={c.key} className="px-4 py-2.5 text-white/70">{c.render ? c.render(it) : String(it[c.key] ?? '—')}</td>)}
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    <button onClick={() => startEdit(it)} className="p-1.5 text-white/50 hover:text-white" title="Edit"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => remove(it)} className="p-1.5 text-white/50 hover:text-amber-400" title="Archive"><Trash2 className="w-4 h-4" /></button>
                    {onExtraActions?.(it, load)}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
