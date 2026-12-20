// Control Center entity types — services, requests, promotions, content, activity

export type ServiceStatus = 'draft' | 'published' | 'hidden' | 'archived'
export type PriceDisplayMode = 'exact' | 'starting' | 'range' | 'quote' | 'hidden'
export type PricingModel = 'fixed' | 'starting' | 'range' | 'per-hour' | 'per-unit' | 'quote'

export interface Service {
  id: string
  slug: string
  nameEn: string
  nameAr?: string
  code?: string
  categoryId: string
  deviceType?: string
  brandCompatibility?: string[]
  modelCompatibility?: string[]
  shortDescription?: string
  description?: string
  instructions?: string
  requiredCustomerInfo?: string[]
  pricingModel: PricingModel
  priceFixed?: number
  priceStarting?: number
  priceMin?: number
  priceMax?: number
  currency: 'EGP'
  priceDisplay: PriceDisplayMode
  estimatedDurationMin?: number
  estimatedDurationMax?: number
  appointmentRequired?: boolean
  walkInAccepted?: boolean
  workingDays?: string[]
  workingHours?: string
  warrantyAvailable?: boolean
  warrantyDuration?: string
  warrantyConditions?: string
  warrantyExclusions?: string
  images: string[]
  mainImage?: string
  status: ServiceStatus
  featured?: boolean
  homepagePlacement?: boolean
  publishAt?: string
  tags?: string[]
  faq?: { q: string; a: string }[]
  createdAt: string
  updatedAt: string
  deletedAt?: string
}

export interface ServiceCategory {
  id: string
  nameEn: string
  nameAr?: string
  slug: string
  description?: string
  icon?: string
  image?: string
  order: number
  visible: boolean
  createdAt: string
  updatedAt: string
}

export const REQUEST_STATUSES = [
  'new', 'under-review', 'awaiting-diagnosis', 'diagnosis-completed',
  'quotation-sent', 'awaiting-approval', 'approved', 'in-progress',
  'waiting-for-parts', 'completed', 'delivered', 'cancelled',
] as const
export type RequestStatus = typeof REQUEST_STATUSES[number]

export interface ServiceRequest {
  id: string
  serviceId?: string
  serviceName?: string
  customerName: string
  phone: string
  whatsapp?: string
  email?: string
  deviceType?: string
  deviceBrand?: string
  deviceModel?: string
  serialOrImei?: string
  problemDescription: string
  customerDescription?: string
  attachments?: string[]
  preferredAppointment?: string
  location?: string
  notes?: string
  status: RequestStatus
  assignedTechnician?: string
  internalNotes?: string
  estimatedQuotation?: number
  finalQuotation?: number
  paymentStatus?: 'unpaid' | 'partial' | 'paid'
  warrantyInfo?: string
  history: { at: string; status: RequestStatus; note?: string }[]
  createdAt: string
  updatedAt: string
}

export interface Promotion {
  id: string
  name: string
  description?: string
  type: 'percent' | 'fixed' | 'coupon'
  value: number
  code?: string
  targetType: 'products' | 'services' | 'category' | 'brand' | 'all'
  targetIds?: string[]
  minPurchase?: number
  maxDiscount?: number
  startAt?: string
  endAt?: string
  status: 'draft' | 'active' | 'paused' | 'ended'
  visible: boolean
  createdAt: string
  updatedAt: string
}

export interface WebsiteContent {
  key: string
  section: string
  label: string
  value: string // text, JSON-encoded for structured values
  updatedAt: string
}

export interface ActivityEntry {
  id: string
  at: string
  actor: string
  action: string
  entityType: string
  entityId: string
  entityLabel?: string
  previousValue?: string
  newValue?: string
  note?: string
}
