import { NextResponse } from 'next/server'
import { JSONStorageManager } from '@/lib/importers/json-storage-manager'
import { requirePermission } from '@/lib/admin/auth-context'
import { sanitizeVariants } from '@/lib/store/variants'

export async function POST(request: Request) {
  const denied = await requirePermission(request, 'products', 'create')
  if (denied) return denied
  try {
    const body = await request.json()
    const allowedFields = new Set([
      'name','sku','barcode','category','brand','description','price','originalPrice','purchasePrice','wholesalePrice',
      'discountPrice','stock','minStock','maxStock','unit','warranty','warrantyType','status','images','features',
      'specifications','specificationSources','documentation','slug','condition','mpn','ean','upc','model','variants'
    ])
    const unknownFields = Object.keys(body).filter((key) => !allowedFields.has(key))
    if (unknownFields.length) {
      return NextResponse.json({ error: `Unknown fields: ${unknownFields.join(', ')}` }, { status: 400 })
    }
    if (body.price !== undefined && (!Number.isFinite(Number(body.price)) || Number(body.price) < 0)) {
      return NextResponse.json({ error: 'Invalid price' }, { status: 400 })
    }
    if (body.stock !== undefined && (!Number.isInteger(Number(body.stock)) || Number(body.stock) < 0)) {
      return NextResponse.json({ error: 'Invalid stock' }, { status: 400 })
    }
    if (body.images !== undefined && !Array.isArray(body.images)) {
      return NextResponse.json({ error: 'Images must be an array' }, { status: 400 })
    }
    if (body.features !== undefined && !Array.isArray(body.features)) {
      return NextResponse.json({ error: 'Features must be an array' }, { status: 400 })
    }
    if (body.variants !== undefined) {
      const sanitized = sanitizeVariants(body.variants)
      if (!sanitized.ok) {
        return NextResponse.json({ error: sanitized.error }, { status: 400 })
      }
      body.variants = sanitized.variants
    }
    const storage = new JSONStorageManager()

    const newProduct = {
      id: `product-${Date.now()}`,
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    await storage.addProduct(newProduct)

    return NextResponse.json({ success: true, product: newProduct })
  } catch (error) {
    console.error('Error creating product:', error)
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const denied = await requirePermission(request, 'products', 'edit')
  if (denied) return denied
  try {
    const body = await request.json()
    const { id, ...updates } = body
    if (!id) return NextResponse.json({ error: 'Product ID required' }, { status: 400 })
    const allowedFields = new Set([
      'name','sku','barcode','category','brand','description','price','originalPrice','purchasePrice','wholesalePrice',
      'discountPrice','stock','minStock','maxStock','unit','warranty','warrantyType','status','images','features',
      'specifications','specificationSources','documentation','slug','condition','mpn','ean','upc','model','changes','variants'
    ])
    const unknownFields = Object.keys(updates).filter((key) => !allowedFields.has(key))
    if (unknownFields.length) {
      return NextResponse.json({ error: `Unknown fields: ${unknownFields.join(', ')}` }, { status: 400 })
    }
    if (updates.price !== undefined && (!Number.isFinite(Number(updates.price)) || Number(updates.price) < 0)) {
      return NextResponse.json({ error: 'Invalid price' }, { status: 400 })
    }
    if (updates.stock !== undefined && (!Number.isInteger(Number(updates.stock)) || Number(updates.stock) < 0)) {
      return NextResponse.json({ error: 'Invalid stock' }, { status: 400 })
    }
    if (updates.images !== undefined && !Array.isArray(updates.images)) {
      return NextResponse.json({ error: 'Images must be an array' }, { status: 400 })
    }
    if (updates.features !== undefined && !Array.isArray(updates.features)) {
      return NextResponse.json({ error: 'Features must be an array' }, { status: 400 })
    }
    if (updates.specifications !== undefined && (typeof updates.specifications !== 'object' || Array.isArray(updates.specifications))) {
      return NextResponse.json({ error: 'Specifications must be a JSON object' }, { status: 400 })
    }
    if (updates.specificationSources !== undefined && (typeof updates.specificationSources !== 'object' || Array.isArray(updates.specificationSources))) {
      return NextResponse.json({ error: 'Specification sources must be a JSON object' }, { status: 400 })
    }
    if (updates.documentation !== undefined && !Array.isArray(updates.documentation)) {
      return NextResponse.json({ error: 'Documentation must be a JSON array' }, { status: 400 })
    }
    if (updates.variants !== undefined) {
      const sanitized = sanitizeVariants(updates.variants)
      if (!sanitized.ok) {
        return NextResponse.json({ error: sanitized.error }, { status: 400 })
      }
      updates.variants = sanitized.variants
    }
    const storage = new JSONStorageManager()

    const updatedProduct = {
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    }

    await storage.updateProduct(id, updatedProduct)

    return NextResponse.json({ success: true, product: updatedProduct })
  } catch (error) {
    console.error('Error updating product:', error)
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const denied = await requirePermission(request, 'products', 'delete')
  if (denied) return denied
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Product ID required' }, { status: 400 })
    }

    const storage = new JSONStorageManager()
    const storageData = await storage.loadStorage()
    const index = storageData.products.findIndex((p: any) => p.id === id)

    if (index >= 0) {
      // Soft delete - add deletedAt timestamp instead of removing
      const product = storageData.products[index] as any
      product.deletedAt = new Date().toISOString()
      product.status = 'archived'
      await storage.saveStorage(storageData)
      return NextResponse.json({ success: true, archived: true })
    }

    return NextResponse.json({ error: 'Product not found' }, { status: 404 })
  } catch (error) {
    console.error('Error archiving product:', error)
    return NextResponse.json({ error: 'Failed to archive product' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  const denied = await requirePermission(request, 'products', 'restore')
  if (denied) return denied
  try {
    const body = await request.json()
    const { id, action } = body

    const storage = new JSONStorageManager()
    const storageData = await storage.loadStorage()

    if (action === 'restore') {
      const index = storageData.products.findIndex((p: any) => p.id === id)
      if (index >= 0) {
        const product = storageData.products[index] as any
        product.deletedAt = null
        product.status = 'active'
        await storage.saveStorage(storageData)
        return NextResponse.json({ success: true, restored: true })
      }
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Error restoring product:', error)
    return NextResponse.json({ error: 'Failed to restore product' }, { status: 500 })
  }
}
