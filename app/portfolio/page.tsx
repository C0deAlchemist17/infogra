import type { Metadata } from 'next'
import LocalizedPublicPage from '@/components/pages/LocalizedPublicPage'

export const metadata: Metadata = {
  title: 'Portfolio',
  description: 'Browse INFOGRA portfolio of web design, development, and branding projects.',
}

export default function PortfolioPage() {
  return <LocalizedPublicPage page="portfolio" />
}
