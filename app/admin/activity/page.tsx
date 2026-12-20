'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search } from 'lucide-react'

interface Entry {
  id: string; at: string; actor: string; action: string
  entityType: string; entityId: string; entityLabel?: string
  previousValue?: string; newValue?: string; note?: string
}

export default function ActivityLogPage() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [entityType, setEntityType] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (entityType) params.set('entityType', entityType)
    const res = await fetch(`/api/admin/activity?${params}`)
    if (res.ok) { const d = await res.json(); setEntries(d.entries || []) }
    setLoading(false)
  }, [search, entityType])

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t) }, [load])

  const types = Array.from(new Set(entries.map((e) => e.entityType)))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Activity Log</h1>
        <p className="text-white/50 text-sm">{entries.length} recent entries</p>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-56">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search actor, action, record…"
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder:text-white/30" />
        </div>
        <select value={entityType} onChange={(e) => setEntityType(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white">
          <option value="">All types</option>
          {types.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/5 text-white/50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Time</th>
              <th className="px-4 py-3 font-medium">Actor</th>
              <th className="px-4 py-3 font-medium">Action</th>
              <th className="px-4 py-3 font-medium">Record</th>
              <th className="px-4 py-3 font-medium">Change</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? <tr><td colSpan={5} className="px-4 py-8 text-center text-white/40">Loading…</td></tr>
              : entries.length === 0 ? <tr><td colSpan={5} className="px-4 py-8 text-center text-white/40">No activity yet</td></tr>
              : entries.map((e) => (
                <tr key={e.id} className="hover:bg-white/5">
                  <td className="px-4 py-2.5 text-white/40 text-xs whitespace-nowrap">{e.at.slice(0, 16).replace('T', ' ')}</td>
                  <td className="px-4 py-2.5 text-white/70">{e.actor}</td>
                  <td className="px-4 py-2.5"><span className="text-accent-primary text-xs font-mono">{e.action}</span></td>
                  <td className="px-4 py-2.5 text-white/70">{e.entityLabel || e.entityId}<span className="text-white/30 text-xs ms-1">({e.entityType})</span></td>
                  <td className="px-4 py-2.5 text-white/50 text-xs">
                    {e.previousValue && e.newValue ? `${e.previousValue} → ${e.newValue}` : e.newValue || e.note || '—'}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
