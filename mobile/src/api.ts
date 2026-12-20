// Central API client — same backend as the website. One source of truth for
// products, prices, availability, AI assistant and PC Builder compatibility.
import { Platform } from 'react-native'

// In dev, point to your local Next.js server; in production builds use the live site.
const DEV_BASE = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000'
const PROD_BASE = 'https://www.infogra.tech'
export const API_BASE = typeof __DEV__ !== 'undefined' && __DEV__ ? DEV_BASE : PROD_BASE

export type PcBuilderSlot = 'cpu' | 'motherboard' | 'ram' | 'gpu' | 'storage' | 'psu' | 'case' | 'cooler' | 'fans'

export interface Product {
  id: string
  sku?: string
  name: string
  slug?: string
  category?: string
  subcategory?: string
  price: number | null
  originalPrice?: number | null
  brand?: string
  images?: string[]
  image?: string | null
  specifications?: Record<string, unknown>
  description?: string
  features?: string[]
  stock?: number
  condition?: string
  warranty?: string
  accessoryType?: string
  isNew?: boolean
  isFeatured?: boolean
  isBestSeller?: boolean
}

export interface ProductListResponse {
  products: Product[]
  pagination: { page: number; limit: number; total: number; totalPages: number }
  facets?: {
    categories: { category: string; count: number }[]
    brands: { brand: string; count: number }[]
    conditions: { condition: string; count: number }[]
    accessoryTypes: { value: string; count: number }[]
  }
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`)
  return res.json() as Promise<T>
}

export interface ProductQuery {
  search?: string
  category?: string
  department?: string
  brand?: string
  condition?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  accessoryType?: string
  facets?: string[]
  sort?: string
  page?: number
  limit?: number
}

export function fetchProducts(q: ProductQuery = {}): Promise<ProductListResponse> {
  const params = new URLSearchParams()
  if (q.search) params.set('search', q.search)
  if (q.department) params.set('department', q.department)
  if (q.category && q.category !== 'all') params.set('category', q.category)
  if (q.brand && q.brand !== 'all') params.set('brand', q.brand)
  if (q.condition && q.condition !== 'all') params.set('condition', q.condition)
  if (q.minPrice) params.set('minPrice', String(q.minPrice))
  if (q.maxPrice) params.set('maxPrice', String(q.maxPrice))
  if (q.inStock) params.set('inStock', 'true')
  if (q.accessoryType) params.set('accessoryType', q.accessoryType)
  for (const facet of q.facets || []) params.append('facet', facet)
  if (q.sort) params.set('sort', q.sort)
  params.set('page', String(q.page || 1))
  params.set('limit', String(q.limit || 24))
  return get<ProductListResponse>(`/api/store/products?${params.toString()}`)
}

export function fetchProduct(id: string): Promise<{ product: Product }> {
  return get<{ product: Product }>(`/api/products?id=${encodeURIComponent(id)}&storage=true&public=1`)
}

export interface PcBuilderItem {
  id: string
  sku?: string
  name: string
  price: number
  stock: number
  image: string | null
  url?: string
  specs: Record<string, string>
  compat?: 'pass' | 'fail' | 'unverified' | 'unknown'
  compatReason?: string
}

export function fetchPcComponents(slot: PcBuilderSlot, opts: {
  search?: string
  brand?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  hideConflicts?: boolean
  sort?: string
  build?: string
  page?: number
} = {}) {
  const params = new URLSearchParams({ slot, limit: '24' })
  if (opts.search) params.set('search', opts.search)
  if (opts.brand && opts.brand !== 'all') params.set('brand', opts.brand)
  if (opts.minPrice) params.set('minPrice', String(opts.minPrice))
  if (opts.maxPrice) params.set('maxPrice', String(opts.maxPrice))
  if (opts.inStock) params.set('inStock', 'true')
  if (opts.hideConflicts) params.set('hideConflicts', 'true')
  if (opts.sort && opts.sort !== 'default') params.set('sort', opts.sort)
  if (opts.build) params.set('build', opts.build)
  if (opts.page) params.set('page', String(opts.page))
  return get<{ slot: string; label: string; products: PcBuilderItem[]; pagination: { page: number; limit: number; total: number; totalPages: number }; filters?: { brands: string[] } }>(`/api/pc-builder?${params}`)
}

export interface CompatCheck {
  id: string
  status: 'pass' | 'fail' | 'unverified'
  messageEn?: string
  messageAr?: string
  products?: string[]
}

export interface PcBuildValidation {
  overall: 'empty' | 'incomplete' | 'compatible' | 'issues' | 'unverified'
  checks: CompatCheck[]
  totalPrice: number
  itemCount: number
  outOfStock: string[]
  estimatedPowerW?: number
}

interface PcBuildValidationResponse {
  validation?: PcBuildValidation
  error?: string
}

export async function validatePcBuild(build: Record<string, string>): Promise<PcBuildValidation> {
  const response = await fetch(`${API_BASE}/api/pc-builder`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ build }),
  })
  const result = await response.json() as PcBuildValidationResponse
  if (!response.ok) {
    throw new Error(result.error || `PC build validation failed with HTTP ${response.status}.`)
  }
  if (!result.validation) {
    throw new Error('PC build validation returned an invalid response.')
  }
  return result.validation
}

export interface AssistantResponse {
  success?: boolean
  error?: string
  reply?: string
  message?: string
  answer?: string
  text?: string
  response?: string
  products?: Product[]
  results?: Product[]
  items?: Product[]
  recommendations?: Product[]
  matches?: Product[]
}

export async function askAssistant(body: Record<string, unknown>): Promise<AssistantResponse> {
  const response = await fetch(`${API_BASE}/api/ai/shopping-tools`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  })
  const result = await response.json() as AssistantResponse
  if (!response.ok || result.success === false) {
    throw new Error(result.error || `Assistant request failed with HTTP ${response.status}.`)
  }
  return result
}

export interface ContactMessage {
  name: string
  email: string
  subject: string
  message: string
  phone?: string
}

export async function submitContactMessage(body: ContactMessage): Promise<void> {
  const response = await fetch(`${API_BASE}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  })
  const result = await response.json() as { success?: boolean; error?: string }
  if (!response.ok || !result.success) {
    throw new Error(result.error || `Contact request failed with HTTP ${response.status}.`)
  }
}

export function formatPrice(n?: number | null) {
  if (n === undefined || n === null) return '—'
  return `${Number(n).toLocaleString('en-US')} ${'EGP'}`
}

export const WHATSAPP_NUMBER = '201061866211'
export function whatsappLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}
