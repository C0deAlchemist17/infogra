import type { Metadata } from 'next'
import LocalizedPublicPage from '@/components/pages/LocalizedPublicPage'

export const metadata: Metadata = {
  title: 'Industries',
  description: 'INFOGRA serves diverse industries with tailored digital solutions.',
}

export default function IndustriesPage() {
  return <LocalizedPublicPage page="industries" />
}
