import { makeCrudHandler } from '@/lib/admin/crud'
import type { ProductCategory, Department } from '@/lib/admin/types'

const VALID_DEPTS = new Set(['computers', 'laptops', 'mobile', 'other'])

export const { GET, POST, PUT, DELETE } = makeCrudHandler({
  entity: 'product-categories',
  module: 'product-categories',
  idPrefix: 'pcat',
  beforeCreate: (b) => {
    if (!b.nameEn?.trim()) return 'Name is required'
    if (!VALID_DEPTS.has(b.department)) return 'Invalid department'
    return null
  },
  beforeUpdate: (existing: ProductCategory, patch: any) => {
    // Department lock: changing department requires explicit confirm flag
    if (patch.department && patch.department !== existing.department && !patch.confirmDepartmentChange) {
      return 'Department change requires confirmDepartmentChange=true after reviewing affected products'
    }
    if (patch.department && !VALID_DEPTS.has(patch.department)) return 'Invalid department'
    return null
  },
})
