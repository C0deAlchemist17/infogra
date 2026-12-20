import { Metadata } from 'next'
import StoreBrowser from '@/components/store/StoreBrowser'

export const metadata: Metadata = {
  title: 'Computers | INFOGRA Store',
  description: 'Shop desktop PCs, towers, workstations, all-in-one computers, components, monitors, storage and networking at INFOGRA.',
}

export default function ComputersPage() {
  return <StoreBrowser department="computers" />
}
