'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Phone, MessageCircle, ChevronDown, X, Save } from 'lucide-react'

interface Request {
  id: string; customerName: string; phone: string; whatsapp?: string; email?: string
  serviceId?: string; serviceName?: string; deviceType?: string; deviceBrand?: string
  deviceModel?: string; serialOrImei?: string; problemDescription: string
  customerDescription?: string; preferredAppointment?: string; location?: string
  status: string; assignedTechnician?: string; internalNotes?: string
  estimatedQuotation?: number; finalQuotation?: number; paymentStatus?: string
  warrantyInfo?: string; history: { at: string; status: string; note?: string }[]
  createdAt: string; updatedAt: string
}

const STATUSES = [
  'new', 'under-review', 'awaiting-diagnosis', 'diagnosis-completed',
  'quotation-sent', 'awaiting-approval', 'approved', 'in-progress',
  'waiting-for-parts', 'completed', 'delivered', 'cancelled',
]
const STATUS_LABELS: Record<string, string> = {
  'new': 'New Request', 'under-review': 'Under Review', 'awaiting-diagnosis': 'Awaiting Diagnosis',
  'diagnosis-completed': 'Diagnosis Completed', 'quotation-sent': 'Quotation Sent',
  'awaiting-approval': 'Awaiting Approval', 'approved': 'Approved', 'in-progress': 'In Progress',
  'waiting-for-parts': 'Waiting for Parts', 'completed': 'Completed', 'delivered': 'Delivered',
  'cancelled': 'Cancelled',
}
const STATUS_COLORS: Record<string, string> = {
  'new': 'bg-blue-500/15 text-blue-400', 'in-progress': 'bg-amber-500/15 text-amber-400',
  'completed': 'bg-emerald-500/15 text-emerald-400', 'delivered': 'bg-emerald-500/15 text-emerald-400',
  'cancelled': 'bg-red-500/15 text-red-400',
}

export default function ServiceRequestsPage() {
  const [requests, setRequests] = useState<Request[]>([])
  const [statuses, setStatuses] = useState<string[]>(STATUSES)
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Request | null>(null)
  const [edit, setEdit] = useState<any>({})
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (statusFilter) params.set('status', statusFilter)
    if (search) params.set('search', search)
    const res = await fetch(`/api/admin/service-requests?${params}`)
    if (res.ok) {
      const d = await res.json()
      setRequests(d.requests || [])
      if (d.statuses?.length) setStatuses(d.statuses)
    }
    setLoading(false)
  }, [statusFilter, search])

  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t) }, [load])

  const openDetail = (r: Request) => {
    setSelected(r)
    setEdit({
      status: r.status, assignedTechnician: r.assignedTechnician || '',
      internalNotes: r.internalNotes || '', estimatedQuotation: r.estimatedQuotation ?? '',
      finalQuotation: r.finalQuotation ?? '', paymentStatus: r.paymentStatus || 'unpaid',
      warrantyInfo: r.warrantyInfo || '', statusNote: '',
    })
  }

  const save = async () => {
    if (!selected) return
    setSaving(true)
    await fetch('/api/admin/service-requests', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: selected.id,
        status: edit.status !== selected.status ? edit.status : undefined,
        note: edit.statusNote || undefined,
        assignedTechnician: edit.assignedTechnician || undefined,
        internalNotes: edit.internalNotes || undefined,
        estimatedQuotation: edit.estimatedQuotation === '' ? undefined : Number(edit.estimatedQuotation),
        finalQuotation: edit.finalQuotation === '' ? undefined : Number(edit.finalQuotation),
        paymentStatus: edit.paymentStatus,
        warrantyInfo: edit.warrantyInfo || undefined,
      }),
    })
    setSaving(false); setSelected(null); load()
  }

  const input = 'w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30'
  const label = 'block text-xs font-medium text-white/50 mb-1'

  const counts = requests.reduce<Record<string, number>>((acc, r) => { acc[r.status] = (acc[r.status] || 0) + 1; return acc }, {})

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Service Requests</h1>
        <p className="text-white/50 text-sm">Repair and service workflow</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['', ...statuses].map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`text-xs px-3 py-1.5 rounded-full border ${statusFilter === s ? 'bg-accent-primary/20 border-accent-primary text-white' : 'border-white/10 text-white/50 hover:text-white'}`}>
            {s ? STATUS_LABELS[s] || s : 'All'} {s && counts[s] ? `(${counts[s]})` : ''}
          </button>
        ))}
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, service…"
          className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder:text-white/30" />
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/5 text-white/50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Service</th>
              <th className="px-4 py-3 font-medium">Device</th>
              <th className="px-4 py-3 font-medium">Problem</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? <tr><td colSpan={6} className="px-4 py-8 text-center text-white/40">Loading…</td></tr>
              : requests.length === 0 ? <tr><td colSpan={6} className="px-4 py-8 text-center text-white/40">No requests</td></tr>
              : requests.map((r) => (
                <tr key={r.id} onClick={() => openDetail(r)} className="hover:bg-white/5 cursor-pointer">
                  <td className="px-4 py-3">
                    <div className="text-white font-medium">{r.customerName}</div>
                    <div className="text-white/40 text-xs flex items-center gap-1"><Phone className="w-3 h-3" />{r.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-white/70">{r.serviceName || '—'}</td>
                  <td className="px-4 py-3 text-white/60 text-xs">{[r.deviceBrand, r.deviceModel].filter(Boolean).join(' ') || '—'}</td>
                  <td className="px-4 py-3 text-white/60 max-w-48 truncate">{r.problemDescription}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[r.status] || 'bg-white/10 text-white/50'}`}>{STATUS_LABELS[r.status] || r.status}</span></td>
                  <td className="px-4 py-3 text-white/40 text-xs">{r.createdAt?.slice(0, 10)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-[#0a1428] border border-white/10 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold text-white">{selected.customerName}</h2>
                <p className="text-white/50 text-sm">{selected.serviceName || 'General request'} · {selected.createdAt?.slice(0, 16).replace('T', ' ')}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-white/50 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm mb-4">
              <div className="bg-white/5 rounded-lg p-3"><div className="text-white/40 text-xs">Phone</div><a href={`tel:${selected.phone}`} className="text-white flex items-center gap-1"><Phone className="w-3 h-3" />{selected.phone}</a></div>
              <div className="bg-white/5 rounded-lg p-3"><div className="text-white/40 text-xs">WhatsApp</div>{selected.whatsapp ? <a href={`https://wa.me/${selected.whatsapp.replace(/\D/g, '')}`} target="_blank" className="text-emerald-400 flex items-center gap-1"><MessageCircle className="w-3 h-3" />{selected.whatsapp}</a> : <span className="text-white/30">—</span>}</div>
              <div className="bg-white/5 rounded-lg p-3 col-span-2"><div className="text-white/40 text-xs">Problem</div><div className="text-white/80">{selected.problemDescription}</div>{selected.customerDescription && <div className="text-white/50 text-xs mt-1">{selected.customerDescription}</div>}</div>
              <div className="bg-white/5 rounded-lg p-3"><div className="text-white/40 text-xs">Device</div><div className="text-white/80">{[selected.deviceBrand, selected.deviceModel, selected.deviceType].filter(Boolean).join(' · ') || '—'}</div></div>
              <div className="bg-white/5 rounded-lg p-3"><div className="text-white/40 text-xs">Appointment</div><div className="text-white/80">{selected.preferredAppointment || '—'}</div></div>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className={label}>Status</label>
                  <select className={input} value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>
                    {statuses.map((s) => <option key={s} value={s}>{STATUS_LABELS[s] || s}</option>)}
                  </select>
                </div>
                <div><label className={label}>Payment</label>
                  <select className={input} value={edit.paymentStatus} onChange={(e) => setEdit({ ...edit, paymentStatus: e.target.value })}>
                    <option value="unpaid">Unpaid</option><option value="partial">Partial</option><option value="paid">Paid</option>
                  </select>
                </div>
                <div><label className={label}>Technician</label><input className={input} value={edit.assignedTechnician} onChange={(e) => setEdit({ ...edit, assignedTechnician: e.target.value })} /></div>
                <div><label className={label}>Status note (logged)</label><input className={input} value={edit.statusNote} onChange={(e) => setEdit({ ...edit, statusNote: e.target.value })} placeholder="Optional note for history" /></div>
                <div><label className={label}>Estimated quotation (EGP)</label><input className={input} type="number" min="0" value={edit.estimatedQuotation} onChange={(e) => setEdit({ ...edit, estimatedQuotation: e.target.value })} /></div>
                <div><label className={label}>Final quotation (EGP)</label><input className={input} type="number" min="0" value={edit.finalQuotation} onChange={(e) => setEdit({ ...edit, finalQuotation: e.target.value })} /></div>
                <div className="col-span-2"><label className={label}>Internal notes</label><textarea className={`${input} min-h-20`} value={edit.internalNotes} onChange={(e) => setEdit({ ...edit, internalNotes: e.target.value })} /></div>
                <div className="col-span-2"><label className={label}>Warranty info</label><input className={input} value={edit.warrantyInfo} onChange={(e) => setEdit({ ...edit, warrantyInfo: e.target.value })} /></div>
              </div>
              {selected.history?.length > 0 && (
                <div>
                  <div className="text-xs text-white/40 mb-1">History</div>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {[...selected.history].reverse().map((h, i) => (
                      <div key={i} className="text-xs text-white/50">{h.at.slice(0, 16).replace('T', ' ')} — {STATUS_LABELS[h.status] || h.status}{h.note ? ` (${h.note})` : ''}</div>
                    ))}
                  </div>
                </div>
              )}
              <button onClick={save} disabled={saving} className="w-full bg-accent-primary text-white py-2 rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2">
                <Save className="w-4 h-4" /> {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
