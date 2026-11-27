'use client'

import { useEffect, useState } from 'react'
import StorePage from '@/app/store/page'

export default function UsedProductsPage() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    window.history.replaceState({}, '', '/store/used?condition=used')
    setReady(true)
  }, [])
  return ready ? <StorePage /> : null
}
