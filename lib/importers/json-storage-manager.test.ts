import { existsSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { JSONStorageManager } from './json-storage-manager'
import type { Product } from '@/types/store'

describe('JSONStorageManager catalog source policy', () => {
  it('rejects Elhamd products without writing them to storage', async () => {
    const storagePath = path.join(tmpdir(), `infogra-storage-${Date.now()}-${Math.random()}`)
    const manager = new JSONStorageManager(storagePath)
    const product: Product = {
      id: 'elhamd-product',
      sku: 'E-1',
      name: 'Elhamd product',
      slug: 'accessories/elhamd-product',
      category: 'accessories',
      subcategory: '',
      price: 100,
      brand: 'Example',
      images: [],
      specifications: {},
      description: '',
      features: [],
      stock: 1,
      condition: 'new',
      warranty: '',
      rating: 0,
      reviews: 0,
      sourceMetadata: { source: 'Elhamd Store' },
    }
    try {
      const result = await manager.importProducts([product], 'add')

      expect(result.success).toBe(false)
      expect(result.errors[0]?.message).toContain('Kimo Store is the sole catalog source')
      expect(existsSync(path.join(storagePath, 'products.json'))).toBe(false)
    } finally {
      rmSync(storagePath, { recursive: true, force: true })
    }
  })
})
