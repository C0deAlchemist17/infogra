'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Package, FolderTree, Tags, Boxes, DollarSign, Upload,
  Truck, Wrench, ClipboardList, Users, Megaphone, Image as ImageIcon,
  FileText, Search, Settings, ScrollText, LogOut, Menu, X, ChevronDown,
} from 'lucide-react'

interface NavItem { name: string; href: string }
interface NavSection { title: string; items: NavItem[]; defaultOpen?: boolean }

const NAV: NavSection[] = [
  {
    title: 'Main',
    items: [
      { name: 'Overview', href: '/admin' },
      { name: 'Activity Log', href: '/admin/activity' },
    ],
  },
  {
    title: 'Products',
    defaultOpen: true,
    items: [
      { name: 'All Products', href: '/admin/products/all' },
      { name: 'Add Product', href: '/admin/products/add' },
      { name: 'Product Health', href: '/admin/product-health' },
      { name: 'Categories', href: '/admin/categories' },
      { name: 'Brands', href: '/admin/brands' },
      { name: 'Filters', href: '/admin/filters' },
      { name: 'Product Categories', href: '/admin/products/categories' },
      { name: 'Product Brands', href: '/admin/products/brands' },
      { name: 'Tags', href: '/admin/products/tags' },
      { name: 'Inventory', href: '/admin/products/stock' },
      { name: 'Low Stock', href: '/admin/products/low-stock' },
      { name: 'Out of Stock', href: '/admin/products/out-of-stock' },
      { name: 'Stock Transfers', href: '/admin/products/stock-transfers' },
      { name: 'Barcodes', href: '/admin/products/barcodes' },
      { name: 'Bulk Edit', href: '/admin/products/bulk-edit' },
      { name: 'Archived', href: '/admin/products/archived' },
    ],
  },
  {
    title: 'Pricing & Import',
    items: [
      { name: 'Price Management', href: '/admin/products/price-management' },
      { name: 'Import Center', href: '/admin/import-center' },
      { name: 'Product Import', href: '/admin/products/import' },
      { name: 'Kimo Import', href: '/admin/kimo-import' },
      { name: 'Suppliers', href: '/admin/products/suppliers' },
      { name: 'Reports', href: '/admin/products/reports' },
    ],
  },
  {
    title: 'Services',
    defaultOpen: true,
    items: [
      { name: 'All Services', href: '/admin/services' },
      { name: 'Service Categories', href: '/admin/service-categories' },
      { name: 'Service Requests', href: '/admin/service-requests' },
      { name: 'Contact Messages', href: '/admin/messages' },
    ],
  },
  {
    title: 'System',
    items: [
      { name: 'Users & Permissions', href: '/admin/users' },
      { name: 'Export', href: '/admin/export' },
      { name: 'Import', href: '/admin/import' },
      { name: 'Media', href: '/admin/products/images' },
      { name: 'Store Test', href: '/admin/store-test' },
      { name: 'Settings', href: '/admin/settings' },
    ],
  },
]

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(NAV.map((s) => [s.title, s.defaultOpen ?? false])))

  if (pathname === '/admin/login') return <>{children}</>

  const isActive = (href: string) =>
    href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)

  const sidebar = (
    <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#020919] border-r border-white/10 flex flex-col transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/10">
        <Link href="/admin" className="text-lg font-bold text-white">INFOGRA <span className="text-accent-primary">Control</span></Link>
        <button className="lg:hidden text-white/70" onClick={() => setMobileOpen(false)}><X className="w-5 h-5" /></button>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {NAV.map((section) => (
          <div key={section.title} className="mb-2">
            <button
              onClick={() => setExpanded((e) => ({ ...e, [section.title]: !e[section.title] }))}
              className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold uppercase tracking-wider text-white/40 hover:text-white/70"
            >
              {section.title}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded[section.title] ? 'rotate-180' : ''}`} />
            </button>
            {expanded[section.title] && section.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  isActive(item.href)
                    ? 'bg-accent-primary/15 text-accent-primary font-medium'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="p-3 border-t border-white/10 space-y-1">
        <Link href="/" className="block px-3 py-1.5 text-sm text-white/50 hover:text-white">← View Website</Link>
        <Link href="/admin/login" className="flex items-center gap-2 px-3 py-1.5 text-sm text-white/50 hover:text-white">
          <LogOut className="w-4 h-4" /> Sign out
        </Link>
      </div>
    </aside>
  )

  return (
    <div className="min-h-screen bg-[#020919]">
      {sidebar}
      {mobileOpen && <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={() => setMobileOpen(false)} />}
      <div className={`${open ? 'lg:pl-64' : 'lg:pl-0'} transition-all`}>
        <header className="sticky top-0 z-20 h-14 bg-[#020919]/90 backdrop-blur border-b border-white/10 flex items-center px-4 lg:px-8 gap-3">
          <button className="lg:hidden text-white/70" onClick={() => setMobileOpen(true)}><Menu className="w-5 h-5" /></button>
          <button className="hidden lg:block text-white/50 hover:text-white" onClick={() => setOpen(!open)}>
            <ChevronDown className={`w-5 h-5 transition-transform ${open ? '' : 'rotate-90'}`} />
          </button>
          <div className="flex-1" />
          <Link href="/admin/service-requests" className="text-sm text-white/60 hover:text-white">Requests</Link>
          <Link href="/admin/settings" className="text-sm text-white/60 hover:text-white">Settings</Link>
        </header>
        <main className="p-4 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
