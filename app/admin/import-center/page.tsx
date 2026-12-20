'use client'

import Link from 'next/link'

export default function ImportCenterPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Kimo Import Center</h1>
        <p className="text-white/50 text-sm">Source synchronization, preview and approval</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/admin/kimo-import" className="bg-white/5 border border-white/10 rounded-xl p-5 hover:border-accent-primary/50">
          <div className="text-white font-semibold mb-1">Run Kimo Import</div>
          <div className="text-white/50 text-sm">Existing scraper + mapper pipeline</div>
        </Link>
        <Link href="/admin/products/import" className="bg-white/5 border border-white/10 rounded-xl p-5 hover:border-accent-primary/50">
          <div className="text-white font-semibold mb-1">File Import</div>
          <div className="text-white/50 text-sm">CSV / JSON / Excel product import</div>
        </Link>
        <Link href="/admin/product-health" className="bg-white/5 border border-white/10 rounded-xl p-5 hover:border-accent-primary/50">
          <div className="text-white font-semibold mb-1">Product Health</div>
          <div className="text-white/50 text-sm">Data quality scan</div>
        </Link>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl p-5">
        <h2 className="text-white font-semibold mb-2">Pricing rules in effect</h2>
        <ul className="text-sm text-white/60 space-y-1 list-disc ms-5">
          <li>New products: source price &gt; 100 EGP → +100 EGP; &lt; 100 → +50 EGP; exactly 100 → manual review</li>
          <li>Used/refurbished: source price × 1.05, rounded half-up</li>
          <li>Manual price overrides are protected — sync never double-marks-up (KIMO_PRICE_RULES_V1)</li>
        </ul>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl p-5">
        <h2 className="text-white font-semibold mb-2">Import approval workflow</h2>
        <p className="text-sm text-white/60">
          Run an import from{' '}
          <Link href="/admin/kimo-import" className="text-accent-primary hover:underline">Kimo Import</Link>, review the
          report, then approve. Manual price overrides (<code className="text-xs">syncPrice=false</code>) are preserved.
        </p>
      </div>
    </div>
  )
}
