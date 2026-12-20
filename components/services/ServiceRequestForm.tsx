'use client'

import { useState } from 'react'
import { X, Send } from 'lucide-react'

interface Props {
  serviceId?: string
  serviceName?: string
  onClose: () => void
}

export default function ServiceRequestForm({ serviceId, serviceName, onClose }: Props) {
  const [form, setForm] = useState({
    customerName: '', phone: '', whatsapp: '', email: '',
    deviceType: '', deviceBrand: '', deviceModel: '', serialOrImei: '',
    problemDescription: '', customerDescription: '', preferredAppointment: '', location: '',
  })
  const [status, setStatus] = useState<'idle' | 'saving' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('saving'); setError('')
    const res = await fetch('/api/service-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, serviceId }),
    })
    const data = await res.json()
    if (!res.ok) { setError(data.error || 'Failed to submit'); setStatus('error'); return }
    setStatus('done')
  }

  const input = 'w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30'
  const label = 'block text-xs font-medium text-white/50 mb-1'

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#0a1428] border border-white/10 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
        {status === 'done' ? (
          <div className="text-center py-8">
            <h3 className="text-xl font-bold text-white mb-2">Request Received</h3>
            <p className="text-white/60 text-sm mb-6">We&apos;ll contact you shortly to confirm your request.</p>
            <button onClick={onClose} className="bg-accent-primary text-white px-6 py-2 rounded-lg text-sm">Close</button>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-white">Request Service</h3>
                {serviceName && <p className="text-white/50 text-sm">{serviceName}</p>}
              </div>
              <button onClick={onClose} className="text-white/50 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={submit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className={label}>Name *</label><input className={input} value={form.customerName} onChange={(e) => set('customerName', e.target.value)} required /></div>
                <div><label className={label}>Phone *</label><input className={input} value={form.phone} onChange={(e) => set('phone', e.target.value)} required placeholder="01xxxxxxxxx" /></div>
                <div><label className={label}>WhatsApp</label><input className={input} value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} /></div>
                <div><label className={label}>Email</label><input className={input} type="email" value={form.email} onChange={(e) => set('email', e.target.value)} /></div>
                <div><label className={label}>Device type</label><input className={input} value={form.deviceType} onChange={(e) => set('deviceType', e.target.value)} placeholder="Phone, Laptop…" /></div>
                <div><label className={label}>Brand</label><input className={input} value={form.deviceBrand} onChange={(e) => set('deviceBrand', e.target.value)} /></div>
                <div><label className={label}>Model</label><input className={input} value={form.deviceModel} onChange={(e) => set('deviceModel', e.target.value)} /></div>
                <div><label className={label}>IMEI / Serial</label><input className={input} value={form.serialOrImei} onChange={(e) => set('serialOrImei', e.target.value)} /></div>
              </div>
              <div><label className={label}>Problem description *</label><textarea className={`${input} min-h-20`} value={form.problemDescription} onChange={(e) => set('problemDescription', e.target.value)} required /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className={label}>Preferred appointment</label><input className={input} value={form.preferredAppointment} onChange={(e) => set('preferredAppointment', e.target.value)} placeholder="e.g. Tomorrow 5pm" /></div>
                <div><label className={label}>Location</label><input className={input} value={form.location} onChange={(e) => set('location', e.target.value)} /></div>
              </div>
              <div><label className={label}>Additional notes</label><textarea className={`${input} min-h-16`} value={form.customerDescription} onChange={(e) => set('customerDescription', e.target.value)} /></div>
              {status === 'error' && <div className="text-red-400 text-sm">{error}</div>}
              <button type="submit" disabled={status === 'saving'} className="w-full bg-accent-primary text-white py-2.5 rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2">
                <Send className="w-4 h-4" /> {status === 'saving' ? 'Submitting…' : 'Submit Request'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
