'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

interface Issue { id: string; name: string; sku?: string; category?: string; department?: string; detail?: string }

const ISSUE_LABELS: Record<string, string> = {
  'missing-name': 'Missing names', 'missing-price': 'Missing prices', 'price-review': 'Price review flags',
  'missing-images': 'Missing images', 'missing-brand': 'Missing brands', 'missing-description': 'Missing descriptions',
  'missing-specs': 'Missing specifications', 'invalid-condition': 'Invalid condition',
  'stock-inconsistency': 'Stock data issues', 'no-department': 'No department', 'duplicate-sku': 'Duplicate SKUs',
  'missing-sku': 'Missing SKUs',
}

export default function ProductHealthPage() {
  const [data, setData] = useState<any>(null)
  const [issue, setIssue] = useState('')
  const [department, setDepartment] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (issue) params.set('issue', issue)
    if (department) params.set('department', department)
    const res = await fetch(`/api/admin/product-health?${params}`)
    if (res.ok) setData(await res.json())
    setLoading(false)
  }, [issue, department])
  useEffect(() => { load() }, [load])

  const rows: Issue[] = issue ? (data?.issues?.[issue] || []) : []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Product Health</h1>
        <p className="text-white/50 text-sm">Data-quality scan of {data?.total ?? '…'} products</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {Object.entries(data?.summary || {}).map(([k, v]) => (
          <button key={k} onClick={() => setIssue(issue === k ? '' : k)}
            className={`text-left bg-white/5 border rounded-xl p-3 transition-colors ${issue === k ? 'border-accent-primary' : 'border-white/10 hover:border-white/30'}`}>
            <div className={`text-xl font-bold ${Number(v) > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>{Number(v)}</div>
            <div className="text-xs text-white/50">{ISSUE_LABELS[k] || k}</div>
          </button>
        ))}
      </div>

      <div className="flex gap-3">
        <select value={department} onChange={(e) => setDepartment(e.target.value)} className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white">
          <option value="">All departments</option>
          <option value="computers">Computers</option>
          <option value="laptops">Laptops</option>
          <option value="mobile">Mobile</option>
          <option value="other">Other</option>
        </select>
        {issue && <button onClick={() => setIssue('')} className="text-sm text-white/50 hover:text-white">Clear issue filter ✕</button>}
      </div>

      {issue && (
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-white/10 text-white font-medium">{ISSUE_LABELS[issue]} — {rows.length} products</div>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-white/5">
              {loading ? <tr><td className="px-4 py-6 text-center text-white/40">Scanning…</td></tr>
                : rows.slice(0, 200).map((r) => (
                  <tr key={r.id} className="hover:bg-white/5">
                    <td className="px-4 py-2.5"><Link href={`/admin/products/${r.id}/edit`} className="text-accent-primary hover:underline">{r.name || r.id}</Link></td>
                    <td className="px-4 py-2.5 text-white/50 font-mono text-xs">{r.sku || '—'}</td>
                    <td className="px-4 py-2.5 text-white/50 text-xs">{r.category}</td>
                    <td className="px-4 py-2.5 text-white/40 text-xs">{r.department}</td>
                  </tr>
                ))}
            </tbody>
          </table>
          {rows.length > 200 && <div className="px-4 py-2 text-white/40 text-xs">Showing first 200 of {rows.length}</div>}
        </div>
      )}
    </div>
  )
}
