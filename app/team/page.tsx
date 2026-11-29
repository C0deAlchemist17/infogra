import type { Metadata } from 'next'
import LocalizedPublicPage from '@/components/pages/LocalizedPublicPage'

export const metadata: Metadata = {
  title: 'Our Team',
  description: 'Meet the talented team behind INFOGRA digital experiences.',
}

export default function TeamPage() {
  return <LocalizedPublicPage page="team" />
}
