/**
 * Image Diagnostic Pipeline for INFOGRA Store
 * Validates all product images and reports failures
 */

import { Product } from '@/types/store'

export interface ImageCheckResult {
  productId: string
  productName: string
  category: string
  imageUrl: string
  status: 'valid' | 'missing' | 'inaccessible' | 'invalid'
  httpStatus?: number
  error?: string
}

export interface ImageRepairReport {
  totalProducts: number
  productsWithValidImages: number
  productsMissingImageData: number
  productsWithInaccessibleUrls: number
  repaired: number
  stillMissing: number
  details: ImageCheckResult[]
}

/**
 * Check if a URL is a valid HTTP(S) URL
 */
function isValidUrl(url: string): boolean {
  try {
    const u = new URL(url)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * Normalize an image URL - fix common issues like double slashes
 */
function normalizeImageUrl(url: string): string {
  if (!url) return ''
  return url
    .replace(/^(https?:\/\/[^/]+)\/\/[^/]+\//, '$1/')
    .replace(/^(https?:\/\/[^/]+)\/\//, '$1/')
    .replace(/\s+/g, '')
}

/**
 * Generate a thumbnail URL from an original image URL
 * For Unsplash: add width parameter
 * For local paths: return as-is
 */
function getThumbnailUrl(url: string, width: number = 400): string {
  if (!url) return ''
  const normalized = normalizeImageUrl(url)
  
  // Unsplash - add width parameter for optimization
  if (normalized.includes('unsplash.com')) {
    const separator = normalized.includes('?') ? '&' : '?'
    return `${normalized}${separator}w=${width}&q=70&auto=format`
  }
  
  // For other external URLs, return as-is
  return normalized
}

/**
 * Generate a detail page image URL (larger)
 */
function getDetailImageUrl(url: string, width: number = 1200): string {
  if (!url) return ''
  const normalized = normalizeImageUrl(url)
  
  if (normalized.includes('unsplash.com')) {
    const separator = normalized.includes('?') ? '&' : '?'
    return `${normalized}${separator}w=${width}&q=85&auto=format`
  }
  
  return normalized
}

/**
 * Run diagnostic on all products
 * In production, this would make actual HTTP requests to verify status
 */
export function diagnoseProductImages(products: Product[]): ImageRepairReport {
  const details: ImageCheckResult[] = []
  let validCount = 0
  let missingCount = 0
  let inaccessibleCount = 0
  let repairedCount = 0
  let stillMissingCount = 0

  for (const product of products) {
    const images = product.images || []
    
    if (!images || images.length === 0) {
      details.push({
        productId: product.id,
        productName: product.name,
        category: product.category,
        imageUrl: '',
        status: 'missing',
        error: 'No image URLs provided',
      })
      missingCount++
      stillMissingCount++
      continue
    }

    let productHasValidImage = false
    
    for (const imageUrl of images) {
      const normalized = normalizeImageUrl(imageUrl)
      
      if (!normalized || !isValidUrl(normalized)) {
        details.push({
          productId: product.id,
          productName: product.name,
          category: product.category,
          imageUrl: imageUrl,
          status: 'invalid',
          error: 'Invalid URL format',
        })
        continue
      }

      // In a real environment, we'd fetch the URL to check HTTP status
      // For now, we validate the URL structure and mark as potentially valid
      // The actual verification happens at runtime with onError handlers
      productHasValidImage = true
      validCount++
      
      // Check if URL needs repair (double slashes, missing params, etc.)
      if (normalized !== imageUrl) {
        repairedCount++
      }
    }

    if (!productHasValidImage && images.length > 0) {
      inaccessibleCount++
      stillMissingCount++
    }
  }

  return {
    totalProducts: products.length,
    productsWithValidImages: validCount,
    productsMissingImageData: missingCount,
    productsWithInaccessibleUrls: inaccessibleCount,
    repaired: repairedCount,
    stillMissing: stillMissingCount,
    details,
  }
}

/**
 * Get the best thumbnail URL for a product
 */
export function getProductThumbnail(product: Product, width: number = 400): string {
  const images = product.images || []
  if (!images || images.length === 0) return ''
  return getThumbnailUrl(images[0], width)
}

/**
 * Get the best detail image URL for a product
 */
export function getProductDetailImage(product: Product, width: number = 1200): string {
  const images = product.images || []
  if (!images || images.length === 0) return ''
  return getDetailImageUrl(images[0], width)
}

/**
 * Get all image URLs for a product (thumbnails for gallery)
 */
export function getProductGalleryImages(product: Product, width: number = 800): string[] {
  const images = product.images || []
  return images.map((img, index) => getThumbnailUrl(img, width))
}