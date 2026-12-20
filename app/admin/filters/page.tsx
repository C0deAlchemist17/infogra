'use client'
import { useState } from 'react'
import CollectionManager from '@/components/admin/CollectionManager'

const DEPTS = [
  { value: 'computers', label: 'Computers' }, { value: 'laptops', label: 'Laptops' },
  { value: 'mobile', label: 'Mobile' }, { value: 'other', label: 'Other' },
]
const TYPES = [
  { value: 'text', label: 'Text' }, { value: 'number', label: 'Number' }, { value: 'boolean', label: 'Boolean' },
  { value: 'single-select', label: 'Single select' }, { value: 'multi-select', label: 'Multi select' }, { value: 'range', label: 'Range' },
]

function FilterPreview() {
  const [department, setDepartment] = useState('computers')
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function run() {
    setLoading(true); setError('')
    try {
      const res = await fetch(`/api/admin/filters/preview?department=${department}&limit=12`)
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Preview failed')
      setData(json)
    } catch (e: any) { setError(e.message); setData(null) }
    finally { setLoading(false) }
  }

  return (
    <div className="mb-6 rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-sm font-semibold text-white">Storefront preview</h2>
        <select value={department} onChange={(e) => setDepartment(e.target.value)}
          className="bg-[#0b1530] border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white">
          {DEPTS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
        </select>
        <button onClick={run} disabled={loading}
          className="px-4 py-1.5 rounded-lg bg-[#1d54b8] hover:bg-[#2558c9] disabled:opacity-50 text-sm font-medium text-white">
          {loading ? 'Loading…' : 'Run preview'}
        </button>
        {data && <span className="text-xs text-white/50">{data.total} products match</span>}
      </div>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      {data && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-white/50 mb-2">Active filters & options</h3>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {(data.facets?.specifications || []).map((f: any) => (
                <div key={f.key} className="text-sm">
                  <span className="text-white/80 font-medium">{f.label || f.key}</span>
                  <span className="text-white/40 text-xs ms-2">({f.values?.length || 0} options)</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {(f.values || []).slice(0, 8).map((v: any) => (
                      <span key={v.value} className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-white/60 border border-white/10">
                        {v.value} · {v.count}
                      </span>
                    ))}
                    {(f.values?.length || 0) > 8 && <span className="text-[11px] text-white/30">+{f.values.length - 8} more</span>}
                  </div>
                </div>
              ))}
              {(data.facets?.specifications || []).length === 0 && <p className="text-xs text-white/40">No spec filters with values for this department.</p>}
            </div>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-white/50 mb-2">Filter diagnostics</h3>
            <div className="space-y-1 max-h-72 overflow-y-auto text-xs">
              {(data.filterDiagnostics || []).map((d: any) => (
                <div key={d.key} className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${d.configured ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                  <span className="font-mono text-white/70">{d.key}</span>
                  <span className="text-white/40">{d.configured ? 'configured' : 'no config — hidden'}</span>
                  <span className="text-white/40">· {d.hasValues ? 'has values' : 'no matching products'}</span>
                </div>
              ))}
            </div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-white/50 mt-4 mb-2">Sample products</h3>
            <ul className="space-y-1 text-xs text-white/60 max-h-32 overflow-y-auto">
              {(data.products || []).map((p: any) => (
                <li key={p.id} className="truncate">{p.name} <span className="text-white/30">— {p.department}</span></li>
              ))}
            </ul>
            {data.legacyCoverage && (
              <div className="mt-4 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-xs">
                <p className="font-medium text-white/70 mb-1">Legacy attribute-system migration</p>
                <p className="text-white/50">
                  {data.legacyCoverage.coveredByConfigs.length}/{data.legacyCoverage.totalLegacyKeys} legacy keys covered by filter configs.
                </p>
                {data.legacyCoverage.missingFromConfigs.length > 0 && (
                  <p className="mt-1 text-amber-400/80">
                    Not covered: {data.legacyCoverage.missingFromConfigs.slice(0, 10).join(', ')}
                    {data.legacyCoverage.missingFromConfigs.length > 10 ? ` +${data.legacyCoverage.missingFromConfigs.length - 10} more` : ''}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function FiltersAdminPage() {
  return (
    <>
      <FilterPreview />
      <CollectionManager
        title="Filter & Attributes Manager"
        subtitle="Department-isolated storefront filters — Computers/Laptops/Mobile never leak"
        apiPath="/api/admin/filters"
        searchKeys={['key', 'labelEn', 'labelAr']}
        columns={[
          { key: 'key', label: 'Key', render: (r) => <span className="font-mono text-xs">{r.key}</span> },
          { key: 'labelEn', label: 'Label', render: (r) => <span>{r.labelEn}{r.labelAr ? <span className="text-white/40 text-xs ms-2" dir="rtl">{r.labelAr}</span> : null}</span> },
          { key: 'type', label: 'Type', render: (r) => <span className="text-xs px-2 py-0.5 rounded-full bg-white/10">{r.type}</span> },
          { key: 'departments', label: 'Departments', render: (r) => <span className="text-xs">{(r.departments || []).length ? r.departments.join(', ') : 'all'}</span> },
          { key: 'visible', label: 'Visible', render: (r) => <span className={`text-xs px-2 py-0.5 rounded-full ${r.visible !== false ? 'bg-emerald-500/15 text-emerald-400' : 'bg-white/10 text-white/40'}`}>{r.visible !== false ? 'yes' : 'no'}</span> },
        ]}
        fields={[
          { name: 'key', label: 'Spec key (matches product.specifications)', required: true, placeholder: 'RAM' },
          { name: 'labelEn', label: 'Label (English)', required: true },
          { name: 'labelAr', label: 'Label (Arabic)' },
          { name: 'type', label: 'Filter type', type: 'select', options: TYPES, required: true },
          { name: 'departments', label: 'Departments (comma-separated, empty = all)', type: 'multiselect' },
          { name: 'categories', label: 'Restrict to categories (comma-separated slugs)', type: 'multiselect' },
          { name: 'values', label: 'Allowed values (comma-separated)', type: 'multiselect' },
          { name: 'unit', label: 'Unit (e.g. GB)' },
          { name: 'displayOrder', label: 'Display order', type: 'number' },
          { name: 'visible', label: 'Visible to customers', type: 'checkbox' },
          { name: 'searchable', label: 'Searchable', type: 'checkbox' },
          { name: 'showOnCards', label: 'Show on product cards', type: 'checkbox' },
          { name: 'showOnDetail', label: 'Show on product page', type: 'checkbox' },
        ]}
      />
    </>
  )
}
