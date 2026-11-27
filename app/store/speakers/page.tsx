'use client'

import { useEffect, useState } from 'react'
import StorePage from '@/app/store/page'

export default function SpeakersPage() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    window.history.replaceState({}, '', '/store/speakers?category=speakers')
    setReady(true)
  }, [])
  return ready ? <StorePage /> : null
}
