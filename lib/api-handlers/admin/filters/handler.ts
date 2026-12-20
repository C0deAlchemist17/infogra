import { makeCrudHandler } from '@/lib/admin/crud'
import type { FilterConfig } from '@/lib/admin/types'

const VALID_TYPES = new Set(['text', 'number', 'boolean', 'single-select', 'multi-select', 'range'])
const VALID_DEPTS = new Set(['computers', 'laptops', 'mobile', 'other'])

export const { GET, POST, PUT, DELETE } = makeCrudHandler({
  entity: 'filter-configs',
  module: 'product-categories', // filter management rides on catalog permissions
  idPrefix: 'filt',
  beforeCreate: (b) => validate(b),
  beforeUpdate: (_e: FilterConfig, patch: any) => validate(patch, true),
})

function validate(b: any, partial = false) {
  if (!partial || b.labelEn !== undefined || b.key !== undefined) {
    if (!b.key?.trim() && !partial) return 'Filter key is required'
    if (!b.labelEn?.trim() && !partial) return 'Label is required'
  }
  if (b.type !== undefined && !VALID_TYPES.has(b.type)) return 'Invalid filter type'
  if (b.departments !== undefined) {
    if (!Array.isArray(b.departments) || b.departments.some((d: string) => !VALID_DEPTS.has(d))) return 'Invalid departments'
  }
  return null
}
