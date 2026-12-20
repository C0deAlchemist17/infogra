import { Metadata } from 'next'
import StoreBrowser from '@/components/store/StoreBrowser'

export const metadata: Metadata = {
  title: 'Laptops | INFOGRA Store',
  description: 'Shop new and used laptops, gaming and business laptops, plus laptop parts and accessories at INFOGRA.',
}

export default function LaptopsPage() {
  return <StoreBrowser department="laptops" />
}
