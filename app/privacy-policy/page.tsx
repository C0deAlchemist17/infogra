import type { Metadata } from 'next'
import LocalizedPublicPage from '@/components/pages/LocalizedPublicPage'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'INFOGRA privacy policy - how we collect, use, and protect your data.',
}

export default function PrivacyPolicyPage() {
  return <LocalizedPublicPage page="privacy-policy" />
}
