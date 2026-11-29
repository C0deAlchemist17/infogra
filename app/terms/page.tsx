import type { Metadata } from 'next'
import LocalizedPublicPage from '@/components/pages/LocalizedPublicPage'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'INFOGRA terms of service and conditions of use.',
}

export default function TermsPage() {
  return <LocalizedPublicPage page="terms" />
}
