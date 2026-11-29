import type { Metadata } from 'next'
import LocalizedPublicPage from '@/components/pages/LocalizedPublicPage'

export const metadata: Metadata = {
  title: 'Case Studies',
  description: 'Explore INFOGRA case studies showcasing successful digital transformation projects.',
}

export default function CaseStudiesPage() {
  return <LocalizedPublicPage page="case-studies" />
}
