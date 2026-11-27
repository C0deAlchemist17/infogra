/**
 * Normalized Attribute System for INFOGRA Store
 * Defines all supported product attributes per category
 * Used by the filtering engine to generate category-specific facets
 */

import { Product } from '@/types/store'

/**
 * Attribute definition with UI configuration
 */
export interface AttributeDefinition {
  key: string
  label: string
  type: 'text' | 'number' | 'select' | 'multiselect' | 'range'
  unit?: string
  facetKey: string  // Used in API facet parameter
}

/**
 * Category-specific attribute configuration
 * Only attributes actually present in the catalog are included
 */
export const CATEGORY_ATTRIBUTES: Record<string, AttributeDefinition[]> = {
  laptops: [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'Processor', label: 'Processor', type: 'multiselect', facetKey: 'Processor' },
    { key: 'RAM', label: 'RAM', type: 'multiselect', facetKey: 'RAM' },
    { key: 'Storage', label: 'Storage', type: 'multiselect', facetKey: 'Storage' },
    { key: 'Graphics', label: 'Graphics Card', type: 'multiselect', facetKey: 'Graphics' },
    { key: 'Display', label: 'Display Size', type: 'multiselect', facetKey: 'Display' },
    { key: 'OS', label: 'Operating System', type: 'multiselect', facetKey: 'OS' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
  desktops: [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'Processor', label: 'Processor', type: 'multiselect', facetKey: 'Processor' },
    { key: 'RAM', label: 'RAM', type: 'multiselect', facetKey: 'RAM' },
    { key: 'Storage', label: 'Storage', type: 'multiselect', facetKey: 'Storage' },
    { key: 'Graphics', label: 'Graphics Card', type: 'multiselect', facetKey: 'Graphics' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
  'graphics-cards': [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'GPU', label: 'GPU Model', type: 'multiselect', facetKey: 'GPU' },
    { key: 'VRAM', label: 'VRAM', type: 'multiselect', facetKey: 'VRAM' },
    { key: 'TDP', label: 'TDP', type: 'multiselect', facetKey: 'TDP' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
  processors: [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'Cores', label: 'Cores', type: 'multiselect', facetKey: 'Cores' },
    { key: 'Socket', label: 'Socket', type: 'multiselect', facetKey: 'Socket' },
    { key: 'TDP', label: 'TDP', type: 'multiselect', facetKey: 'TDP' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
  motherboards: [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'Socket', label: 'Socket', type: 'multiselect', facetKey: 'Socket' },
    { key: 'Form Factor', label: 'Form Factor', type: 'multiselect', facetKey: 'Form Factor' },
    { key: 'Memory', label: 'Memory Type', type: 'multiselect', facetKey: 'Memory' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
  ram: [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'Type', label: 'RAM Type', type: 'multiselect', facetKey: 'Type' },
    { key: 'Capacity', label: 'Capacity', type: 'multiselect', facetKey: 'Capacity' },
    { key: 'Speed', label: 'Speed', type: 'multiselect', facetKey: 'Speed' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
  storage: [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'Type', label: 'Type', type: 'multiselect', facetKey: 'Type' },
    { key: 'Capacity', label: 'Capacity', type: 'multiselect', facetKey: 'Capacity' },
    { key: 'Interface', label: 'Interface', type: 'multiselect', facetKey: 'Interface' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
  monitors: [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'Size', label: 'Screen Size', type: 'multiselect', facetKey: 'Size' },
    { key: 'Resolution', label: 'Resolution', type: 'multiselect', facetKey: 'Resolution' },
    { key: 'Refresh Rate', label: 'Refresh Rate', type: 'multiselect', facetKey: 'Refresh Rate' },
    { key: 'Panel', label: 'Panel Type', type: 'multiselect', facetKey: 'Panel' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
  keyboards: [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'Switch', label: 'Switch Type', type: 'multiselect', facetKey: 'Switch' },
    { key: 'Layout', label: 'Layout', type: 'multiselect', facetKey: 'Layout' },
    { key: 'Connection', label: 'Connection', type: 'multiselect', facetKey: 'Connection' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
  mice: [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'Sensor', label: 'Sensor', type: 'multiselect', facetKey: 'Sensor' },
    { key: 'DPI', label: 'DPI', type: 'multiselect', facetKey: 'DPI' },
    { key: 'Connection', label: 'Connection', type: 'multiselect', facetKey: 'Connection' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
  headsets: [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'Connection', label: 'Connection', type: 'multiselect', facetKey: 'Connection' },
    { key: 'Driver', label: 'Driver Size', type: 'multiselect', facetKey: 'Driver' },
    { key: 'Battery', label: 'Battery', type: 'multiselect', facetKey: 'Battery' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
  'power-supplies': [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'Wattage', label: 'Wattage', type: 'multiselect', facetKey: 'Wattage' },
    { key: 'Efficiency', label: 'Efficiency Rating', type: 'multiselect', facetKey: 'Efficiency' },
    { key: 'Modular', label: 'Modular', type: 'multiselect', facetKey: 'Modular' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
  cases: [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'Form Factor', label: 'Form Factor', type: 'multiselect', facetKey: 'Form Factor' },
    { key: 'Motherboard', label: 'Motherboard Support', type: 'multiselect', facetKey: 'Motherboard' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
  cooling: [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
  routers: [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'WiFi', label: 'WiFi Standard', type: 'multiselect', facetKey: 'WiFi' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
  printers: [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
  accessories: [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ],
}

/**
 * Get attribute definitions for a specific category
 * Returns only attributes supported by actual product records
 */
export function getAttributesForCategory(category: string): AttributeDefinition[] {
  return CATEGORY_ATTRIBUTES[category] || [
    { key: 'brand', label: 'Brand', type: 'multiselect', facetKey: 'brand' },
    { key: 'price', label: 'Price (EGP)', type: 'range', facetKey: 'price' },
  ]
}

/**
 * Normalize a product's specifications - ensure consistent key naming
 * Does not destroy original values, just normalizes keys
 */
export function normalizeProductSpecs(specs: Record<string, string>): Record<string, string> {
  const normalized: Record<string, string> = {}
  
  for (const [key, value] of Object.entries(specs)) {
    if (!value || value.trim() === '') continue
    normalized[key.trim()] = value.trim()
  }
  
  return normalized
}

/**
 * Extract all unique specification keys for a category from products
 * Used to dynamically build facet options
 */
export function getSpecificationKeysForCategory(
  products: Product[],
  category: string
): string[] {
  const keys = new Set<string>()
  for (const product of products) {
    if (product.category !== category) continue
    const specs = product.specifications || {}
    for (const key of Object.keys(specs)) {
      keys.add(key)
    }
  }
  return Array.from(keys).sort()
}

/**
 * Get facet values for a specific attribute key within a category
 * Returns unique values with counts
 */
export function getFacetValuesForKey(
  products: Product[],
  category: string,
  key: string
): { value: string; count: number }[] {
  const counts = new Map<string, number>()
  
  for (const product of products) {
    if (product.category !== category) continue
    const specs = product.specifications || {}
    const value = specs[key]
    if (value && value.trim() !== '') {
      const trimmed = value.trim()
      counts.set(trimmed, (counts.get(trimmed) || 0) + 1)
    }
  }
  
  return Array.from(counts.entries())
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
}