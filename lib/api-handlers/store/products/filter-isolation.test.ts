import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import * as fs from 'fs'
import * as path from 'path'
import { matchesFilters, sanitizeFacetParams, invalidateFilterConfigCache } from './handler'

const COLLECTIONS = path.join(process.cwd(), 'data', 'storage', 'collections')
const CONFIG_FILE = path.join(COLLECTIONS, 'filter-configs.json')
let hadConfigFile = false
let priorConfig: string | null = null

beforeAll(() => {
  hadConfigFile = fs.existsSync(CONFIG_FILE)
  if (hadConfigFile) priorConfig = fs.readFileSync(CONFIG_FILE, 'utf-8')
  fs.mkdirSync(COLLECTIONS, { recursive: true })
  fs.writeFileSync(CONFIG_FILE, JSON.stringify([
    { id: 'f1', key: 'RAM', labelEn: 'RAM', type: 'multi-select', departments: ['laptops'], displayOrder: 1, visible: true, searchable: true, showOnCards: true, showOnDetail: true, createdAt: '', updatedAt: '' },
    { id: 'f2', key: 'GPU', labelEn: 'GPU', type: 'multi-select', departments: ['computers'], displayOrder: 2, visible: true, searchable: true, showOnCards: true, showOnDetail: true, createdAt: '', updatedAt: '' },
    { id: 'f3', key: 'SecretSpec', labelEn: 'Hidden', type: 'text', departments: ['computers'], displayOrder: 3, visible: false, searchable: true, showOnCards: true, showOnDetail: true, createdAt: '', updatedAt: '' },
    { id: 'f4', key: 'ScreenSize', labelEn: 'Screen', type: 'range', departments: ['laptops'], displayOrder: 4, visible: true, searchable: true, showOnCards: true, showOnDetail: true, createdAt: '', updatedAt: '' },
  ]))
  invalidateFilterConfigCache()
})

afterAll(() => {
  if (hadConfigFile && priorConfig !== null) fs.writeFileSync(CONFIG_FILE, priorConfig)
  else if (fs.existsSync(CONFIG_FILE)) fs.unlinkSync(CONFIG_FILE)
  invalidateFilterConfigCache()
})

const laptop = {
  id: 'p1', name: 'Laptop', department: 'laptops', brand: 'Lenovo', price: 100,
  specifications: { RAM: '8 GB', Storage: '512GB', Processor: 'Core i5', ScreenSize: '15.6"' },
}
const desktop = {
  id: 'p2', name: 'PC', department: 'computers', brand: 'ASUS', price: 200,
  specifications: { RAM: '16GB', GPU: 'RTX 4060' },
}

describe('department isolation', () => {
  it('rejects products from other departments', () => {
    expect(matchesFilters(laptop, new URLSearchParams('department=computers'))).toBe(false)
    expect(matchesFilters(desktop, new URLSearchParams('department=laptops'))).toBe(false)
    expect(matchesFilters(laptop, new URLSearchParams('department=laptops'))).toBe(true)
    expect(matchesFilters(desktop, new URLSearchParams('department=computers'))).toBe(true)
  })

  it('drops facet keys not configured for the department', () => {
    // GPU is computers-only; requesting it under laptops must be stripped.
    const params = new URLSearchParams('department=laptops&facet=GPU:RTX%204060&facet=RAM:8GB')
    const clean = sanitizeFacetParams(params)
    expect(clean.getAll('facet')).toEqual(['RAM:8GB'])
    // Under computers, GPU survives but RAM (laptops-only) is stripped.
    const params2 = new URLSearchParams('department=computers&facet=GPU:RTX%204060&facet=RAM:16GB')
    expect(sanitizeFacetParams(params2).getAll('facet')).toEqual(['GPU:RTX 4060'])
  })

  it('sanitizes range params by department too', () => {
    const params = new URLSearchParams('department=laptops&range=ScreenSize:14:16&range=GPU:1:9')
    expect(sanitizeFacetParams(params).getAll('range')).toEqual(['ScreenSize:14:16'])
  })

  it('ignores facet params when no configs exist for department', () => {
    const params = new URLSearchParams('department=mobile&facet=Anything:Yes')
    // mobile has no configs → legacy passthrough
    expect(sanitizeFacetParams(params).getAll('facet')).toEqual(['Anything:Yes'])
  })
})

describe('normalized facet matching', () => {
  it('matches equivalent units', () => {
    expect(matchesFilters(laptop, new URLSearchParams('department=laptops&facet=RAM:8GB'))).toBe(true)
    expect(matchesFilters(laptop, new URLSearchParams('department=laptops&facet=RAM:8192MB'))).toBe(true)
    expect(matchesFilters(laptop, new URLSearchParams('department=laptops&facet=RAM:16GB'))).toBe(false)
  })

  it('ORs values within a facet, ANDs across facets', () => {
    const p = new URLSearchParams('department=laptops&facet=RAM:8GB&facet=RAM:16GB&facet=Storage:512GB')
    expect(matchesFilters(laptop, p)).toBe(true) // RAM 8GB matches one of the OR values
    const p2 = new URLSearchParams('department=laptops&facet=RAM:16GB&facet=Storage:512GB')
    expect(matchesFilters(laptop, p2)).toBe(false)
  })

  it('matches numeric ranges', () => {
    expect(matchesFilters(laptop, new URLSearchParams('department=laptops&range=ScreenSize:14:16'))).toBe(true)
    expect(matchesFilters(laptop, new URLSearchParams('department=laptops&range=ScreenSize:16:18'))).toBe(false)
    expect(matchesFilters(laptop, new URLSearchParams('department=laptops&range=ScreenSize::16'))).toBe(true)
    expect(matchesFilters(laptop, new URLSearchParams('department=laptops&range=ScreenSize:15:'))).toBe(true)
    expect(matchesFilters(laptop, new URLSearchParams('department=laptops&range=ScreenSize:abc:16'))).toBe(false)
  })

  it('matches GPU normalization', () => {
    expect(matchesFilters(desktop, new URLSearchParams('department=computers&facet=GPU:RTX%204060'))).toBe(true)
    expect(matchesFilters(desktop, new URLSearchParams('department=computers&facet=GPU:RTX4060'))).toBe(true)
    expect(matchesFilters(desktop, new URLSearchParams('department=computers&facet=GPU:GTX%201660'))).toBe(false)
  })
})
