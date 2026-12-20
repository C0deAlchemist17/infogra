import { Metadata } from 'next'
import StoreBrowser from '@/components/store/StoreBrowser'

export const metadata: Metadata = {
  title: 'Mobile | INFOGRA Store',
  description: 'Shop smartphones, Android phones, tablets, smartwatches and mobile accessories at INFOGRA.',
}

export default function MobilePage() {
  return <StoreBrowser department="mobile" />
}
