import { NextResponse } from 'next/server'
import { JSONStorageManager } from '@/lib/importers/json-storage-manager'
import { requirePermission } from '@/lib/admin/auth-context'

interface Supplier {
  id: string
  name: string
  contact: string
  email: string
  phone: string
  address: string
  productCount: number
  notes: string
  createdAt: string
}

// In-memory storage for suppliers (in production, use a database)
let suppliers: Supplier[] = [
  {
    id: 'supplier-1',
    name: 'Kimo Store',
    contact: 'Kimo Store Manager',
    email: 'contact@kimostore.net',
    phone: '',
    address: '',
    productCount: 0, // computed live from catalog in GET
    notes: 'Primary electronics supplier',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'supplier-2',
    name: 'Elhamd Store',
    contact: 'Elhamd Store Manager',
    email: 'info@elhamdstore.com',
    phone: '',
    address: '',
    productCount: 0, // computed live from catalog in GET
    notes: 'Secondary electronics supplier',
    createdAt: new Date().toISOString(),
  },
]

async function realProductCounts(): Promise<Map<string, number>> {
  const counts = new Map<string, number>()
  try {
    const storage = new JSONStorageManager()
    const products = await storage.getAllProducts()
    for (const p of products as any[]) {
      const source = String(p.sourceMetadata?.source || '').toLowerCase()
      if (!source) continue
      counts.set(source, (counts.get(source) || 0) + 1)
    }
  } catch {
    // catalog unavailable — counts stay 0 rather than fabricated
  }
  return counts
}

export async function GET(request: Request) {
  const denied = await requirePermission(request, 'products', 'view')
  if (denied) return denied
  try {
    const counts = await realProductCounts()
    const withCounts = suppliers.map((s) => ({
      ...s,
      productCount: counts.get(s.name.toLowerCase()) ?? 0,
    }))
    return NextResponse.json({ suppliers: withCounts })
  } catch (error) {
    console.error('Error fetching suppliers:', error)
    return NextResponse.json({ error: 'Failed to fetch suppliers' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const denied = await requirePermission(request, 'products', 'edit')
  if (denied) return denied
  try {
    const body = await request.json()
    const { name, contact, email, phone, address, notes } = body

    const newSupplier: Supplier = {
      id: `supplier-${Date.now()}`,
      name,
      contact,
      email,
      phone,
      address,
      productCount: 0,
      notes,
      createdAt: new Date().toISOString(),
    }

    suppliers.push(newSupplier)

    return NextResponse.json({ success: true, supplier: newSupplier })
  } catch (error) {
    console.error('Error creating supplier:', error)
    return NextResponse.json({ error: 'Failed to create supplier' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const denied = await requirePermission(request, 'products', 'edit')
  if (denied) return denied
  try {
    const body = await request.json()
    const { id, name, contact, email, phone, address, notes } = body

    const index = suppliers.findIndex((s) => s.id === id)
    if (index >= 0) {
      suppliers[index] = {
        ...suppliers[index],
        name,
        contact,
        email,
        phone,
        address,
        notes,
      }
      return NextResponse.json({ success: true, supplier: suppliers[index] })
    }

    return NextResponse.json({ error: 'Supplier not found' }, { status: 404 })
  } catch (error) {
    console.error('Error updating supplier:', error)
    return NextResponse.json({ error: 'Failed to update supplier' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const denied = await requirePermission(request, 'products', 'delete')
  if (denied) return denied
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Supplier ID required' }, { status: 400 })
    }

    const index = suppliers.findIndex((s) => s.id === id)
    if (index >= 0) {
      suppliers.splice(index, 1)
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Supplier not found' }, { status: 404 })
  } catch (error) {
    console.error('Error deleting supplier:', error)
    return NextResponse.json({ error: 'Failed to delete supplier' }, { status: 500 })
  }
}
