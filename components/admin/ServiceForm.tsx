'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Category { id: string; nameEn: string }

const EMPTY = {
  nameEn: '', nameAr: '', code: '', categoryId: '', slug: '', deviceType: '',
  brandCompatibility: '', modelCompatibility: '', shortDescription: '', description: '',
  instructions: '', requiredCustomerInfo: '',
  pricingModel: 'quote', priceFixed: '', priceStarting: '', priceMin: '', priceMax: '',
  priceDisplay: 'quote', currency: 'EGP',
  estimatedDurationMin: '', estimatedDurationMax: '',
  appointmentRequired: false, walkInAccepted: true,
  workingDays: '', workingHours: '',
  warrantyAvailable: false, warrantyDuration: '', warrantyConditions: '', warrantyExclusions: '',
  images: '', mainImage: '', status: 'draft', featured: false, homepagePlacement: false,
  tags: '', faq: '',
}

export default function ServiceForm({ serviceId }: { serviceId?: string }) {
  const router = useRouter()
  const [form, setForm] = useState<any>(EMPTY)
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(!!serviceId)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/admin/service-categories').then((r) => r.json()).then((d) => {
      setCategories(d.categories || [])
      if (!serviceId && d.categories?.length) setForm((f: any) => ({ ...f, categoryId: d.categories[0].id }))
    }).catch(() => {})
    if (serviceId) {
      fetch('/api/admin/services').then((r) => r.json()).then((d) => {
        const s = (d.services || []).find((x: any) => x.id === serviceId)
        if (s) setForm({
          ...EMPTY, ...s,
          brandCompatibility: (s.brandCompatibility || []).join(', '),
          modelCompatibility: (s.modelCompatibility || []).join(', '),
          images: (s.images || []).join('\n'),
          tags: (s.tags || []).join(', '),
          requiredCustomerInfo: (s.requiredCustomerInfo || []).join(', '),
          workingDays: (s.workingDays || []).join(', '),
          faq: s.faq ? JSON.stringify(s.faq, null, 2) : '',
        })
      }).finally(() => setLoading(false))
    }
  }, [serviceId])

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }))
  const num = (v: string) => (v === '' ? undefined : Number(v))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true); setError('')
    const payload: any = {
      nameEn: form.nameEn, nameAr: form.nameAr || undefined, code: form.code || undefined,
      categoryId: form.categoryId, slug: form.slug || undefined, deviceType: form.deviceType || undefined,
      brandCompatibility: form.brandCompatibility ? form.brandCompatibility.split(',').map((s: string) => s.trim()).filter(Boolean) : undefined,
      modelCompatibility: form.modelCompatibility ? form.modelCompatibility.split(',').map((s: string) => s.trim()).filter(Boolean) : undefined,
      shortDescription: form.shortDescription || undefined, description: form.description || undefined,
      instructions: form.instructions || undefined,
      requiredCustomerInfo: form.requiredCustomerInfo ? form.requiredCustomerInfo.split(',').map((s: string) => s.trim()).filter(Boolean) : undefined,
      pricingModel: form.pricingModel,
      priceFixed: num(form.priceFixed), priceStarting: num(form.priceStarting),
      priceMin: num(form.priceMin), priceMax: num(form.priceMax),
      priceDisplay: form.priceDisplay, currency: 'EGP',
      estimatedDurationMin: num(form.estimatedDurationMin), estimatedDurationMax: num(form.estimatedDurationMax),
      appointmentRequired: !!form.appointmentRequired, walkInAccepted: !!form.walkInAccepted,
      workingDays: form.workingDays ? form.workingDays.split(',').map((s: string) => s.trim()).filter(Boolean) : undefined,
      workingHours: form.workingHours || undefined,
      warrantyAvailable: !!form.warrantyAvailable, warrantyDuration: form.warrantyDuration || undefined,
      warrantyConditions: form.warrantyConditions || undefined, warrantyExclusions: form.warrantyExclusions || undefined,
      images: form.images ? form.images.split('\n').map((s: string) => s.trim()).filter(Boolean) : [],
      mainImage: form.mainImage || undefined,
      status: form.status, featured: !!form.featured, homepagePlacement: !!form.homepagePlacement,
      tags: form.tags ? form.tags.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
    }
    if (form.faq?.trim()) {
      try { payload.faq = JSON.parse(form.faq) } catch { setError('FAQ must be valid JSON'); setSaving(false); return }
    }
    const res = await fetch('/api/admin/services', {
      method: serviceId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(serviceId ? { id: serviceId, ...payload } : payload),
    })
    const data = await res.json()
    if (!res.ok) { setError(data.error || 'Save failed'); setSaving(false); return }
    router.push('/admin/services')
  }

  if (loading) return <div className="text-white/50">Loading…</div>

  const input = 'w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30'
  const label = 'block text-xs font-medium text-white/50 mb-1'

  return (
    <form onSubmit={submit} className="max-w-4xl space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">{serviceId ? 'Edit Service' : 'Add Service'}</h1>
        <div className="flex gap-2">
          <button type="button" onClick={() => router.push('/admin/services')} className="px-4 py-2 text-sm text-white/60 hover:text-white">Cancel</button>
          <button type="submit" disabled={saving} className="px-4 py-2 text-sm bg-accent-primary text-white rounded-lg hover:opacity-90 disabled:opacity-50">
            {saving ? 'Saving…' : 'Save Service'}
          </button>
        </div>
      </div>
      {error && <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2">{error}</div>}

      <section className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
        <h2 className="text-white font-semibold">Basic Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><label className={label}>Name (English) *</label><input className={input} value={form.nameEn} onChange={(e) => set('nameEn', e.target.value)} required /></div>
          <div><label className={label}>Name (Arabic)</label><input className={input} dir="rtl" value={form.nameAr} onChange={(e) => set('nameAr', e.target.value)} /></div>
          <div><label className={label}>Service Code</label><input className={input} value={form.code} onChange={(e) => set('code', e.target.value)} /></div>
          <div><label className={label}>Slug</label><input className={input} value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="auto-generated if empty" /></div>
          <div>
            <label className={label}>Category</label>
            <select className={input} value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.nameEn}</option>)}
            </select>
          </div>
          <div><label className={label}>Device Type</label><input className={input} value={form.deviceType} onChange={(e) => set('deviceType', e.target.value)} placeholder="e.g. Smartphone, Laptop" /></div>
          <div><label className={label}>Brand Compatibility (comma-separated)</label><input className={input} value={form.brandCompatibility} onChange={(e) => set('brandCompatibility', e.target.value)} /></div>
          <div><label className={label}>Model Compatibility (comma-separated)</label><input className={input} value={form.modelCompatibility} onChange={(e) => set('modelCompatibility', e.target.value)} /></div>
        </div>
        <div><label className={label}>Short Description</label><input className={input} value={form.shortDescription} onChange={(e) => set('shortDescription', e.target.value)} /></div>
        <div><label className={label}>Full Description</label><textarea className={`${input} min-h-28`} value={form.description} onChange={(e) => set('description', e.target.value)} /></div>
        <div><label className={label}>Service Instructions</label><textarea className={`${input} min-h-20`} value={form.instructions} onChange={(e) => set('instructions', e.target.value)} /></div>
        <div><label className={label}>Required Customer Info (comma-separated)</label><input className={input} value={form.requiredCustomerInfo} onChange={(e) => set('requiredCustomerInfo', e.target.value)} placeholder="Name, Phone, IMEI…" /></div>
      </section>

      <section className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
        <h2 className="text-white font-semibold">Pricing</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={label}>Pricing Model</label>
            <select className={input} value={form.pricingModel} onChange={(e) => set('pricingModel', e.target.value)}>
              <option value="fixed">Fixed price</option>
              <option value="starting">Starting price</option>
              <option value="range">Price range</option>
              <option value="per-hour">Per hour</option>
              <option value="per-unit">Per unit</option>
              <option value="quote">Quote required</option>
            </select>
          </div>
          <div>
            <label className={label}>Public Price Display</label>
            <select className={input} value={form.priceDisplay} onChange={(e) => set('priceDisplay', e.target.value)}>
              <option value="exact">Exact price</option>
              <option value="starting">Starting price</option>
              <option value="range">Price range</option>
              <option value="quote">Request a quote</option>
              <option value="hidden">Hide price</option>
            </select>
          </div>
          <div><label className={label}>Fixed Price (EGP)</label><input className={input} type="number" min="0" value={form.priceFixed} onChange={(e) => set('priceFixed', e.target.value)} /></div>
          <div><label className={label}>Starting Price (EGP)</label><input className={input} type="number" min="0" value={form.priceStarting} onChange={(e) => set('priceStarting', e.target.value)} /></div>
          <div><label className={label}>Min Price (EGP)</label><input className={input} type="number" min="0" value={form.priceMin} onChange={(e) => set('priceMin', e.target.value)} /></div>
          <div><label className={label}>Max Price (EGP)</label><input className={input} type="number" min="0" value={form.priceMax} onChange={(e) => set('priceMax', e.target.value)} /></div>
        </div>
      </section>

      <section className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
        <h2 className="text-white font-semibold">Duration & Availability</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div><label className={label}>Min Duration (min)</label><input className={input} type="number" min="0" value={form.estimatedDurationMin} onChange={(e) => set('estimatedDurationMin', e.target.value)} /></div>
          <div><label className={label}>Max Duration (min)</label><input className={input} type="number" min="0" value={form.estimatedDurationMax} onChange={(e) => set('estimatedDurationMax', e.target.value)} /></div>
          <div><label className={label}>Working Hours</label><input className={input} value={form.workingHours} onChange={(e) => set('workingHours', e.target.value)} placeholder="9:00–21:00" /></div>
          <div><label className={label}>Working Days (comma-separated)</label><input className={input} value={form.workingDays} onChange={(e) => set('workingDays', e.target.value)} placeholder="Saturday,Sunday,…" /></div>
          <label className="flex items-center gap-2 text-sm text-white/70"><input type="checkbox" checked={form.appointmentRequired} onChange={(e) => set('appointmentRequired', e.target.checked)} /> Appointment required</label>
          <label className="flex items-center gap-2 text-sm text-white/70"><input type="checkbox" checked={form.walkInAccepted} onChange={(e) => set('walkInAccepted', e.target.checked)} /> Walk-in accepted</label>
        </div>
      </section>

      <section className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
        <h2 className="text-white font-semibold">Warranty</h2>
        <label className="flex items-center gap-2 text-sm text-white/70"><input type="checkbox" checked={form.warrantyAvailable} onChange={(e) => set('warrantyAvailable', e.target.checked)} /> Warranty available</label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div><label className={label}>Warranty Duration</label><input className={input} value={form.warrantyDuration} onChange={(e) => set('warrantyDuration', e.target.value)} placeholder="30 days" /></div>
          <div><label className={label}>Conditions</label><input className={input} value={form.warrantyConditions} onChange={(e) => set('warrantyConditions', e.target.value)} /></div>
          <div><label className={label}>Exclusions</label><input className={input} value={form.warrantyExclusions} onChange={(e) => set('warrantyExclusions', e.target.value)} /></div>
        </div>
      </section>

      <section className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
        <h2 className="text-white font-semibold">Media & Publishing</h2>
        <div><label className={label}>Image URLs (one per line)</label><textarea className={`${input} min-h-24 font-mono text-xs`} value={form.images} onChange={(e) => set('images', e.target.value)} placeholder="/assets/img/… or https://…" /></div>
        <div><label className={label}>Main Image URL</label><input className={input} value={form.mainImage} onChange={(e) => set('mainImage', e.target.value)} /></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className={label}>Status</label>
            <select className={input} value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="hidden">Hidden</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm text-white/70 pt-5"><input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} /> Featured</label>
          <label className="flex items-center gap-2 text-sm text-white/70 pt-5"><input type="checkbox" checked={form.homepagePlacement} onChange={(e) => set('homepagePlacement', e.target.checked)} /> Homepage</label>
          <div><label className={label}>Tags (comma-separated)</label><input className={input} value={form.tags} onChange={(e) => set('tags', e.target.value)} /></div>
        </div>
        <div><label className={label}>FAQ (JSON array of {"{q,a}"})</label><textarea className={`${input} min-h-24 font-mono text-xs`} value={form.faq} onChange={(e) => set('faq', e.target.value)} placeholder='[{"q":"…","a":"…"}]' /></div>
      </section>
    </form>
  )
}
