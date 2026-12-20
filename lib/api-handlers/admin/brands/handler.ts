import { makeCrudHandler } from '@/lib/admin/crud'
import type { Brand, Department } from '@/lib/admin/types'

const VALID_DEPTS = new Set(['computers', 'laptops', 'mobile', 'other'])

export const { GET, POST, PUT, DELETE } = makeCrudHandler({
  entity: 'brands',
  module: 'brands',
  idPrefix: 'brand',
  beforeCreate: (b) => {
    if (!b.name?.trim()) return 'Brand name is required'
    return null
  },
  beforeUpdate: (existing: Brand, patch: any) => {
    if (patch.departments && !Array.isArray(patch.departments)) return 'departments must be an array'
    if (patch.departments?.some((d: string) => !VALID_DEPTS.has(d))) return 'Invalid department in departments list'
    return null
  },
})
