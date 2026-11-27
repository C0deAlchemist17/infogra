'use client'

import { useEffect, useState } from 'react'
import StorePage from '@/app/store/page'

export default function SecuritySystemsPage() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    window.history.replaceState({}, '', '/store/security-systems?category=security-systems')
    setReady(true)
  }, [])
  return ready ? <StorePage /> : null
}
