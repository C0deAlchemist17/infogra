export interface ParsedSpecification {
  key: string
  value: string
  category: string
}

export function parseProductDescription(description: string): ParsedSpecification[] {
  if (!description) return []
  
  const specs: ParsedSpecification[] = []
  const text = description.trim()
  
  // Split by common delimiters
  const parts = text.split(/\s{2,}|\n|\r|;|\./).filter(p => p.trim())
  
  for (const part of parts) {
    const trimmed = part.trim()
    if (!trimmed) continue
    
    // Try to find key-value pairs
    const colonMatch = trimmed.match(/^([^:]+):\s*(.+)$/)
    if (colonMatch) {
      const key = colonMatch[1].trim()
      const value = colonMatch[2].trim()
      if (key && value && key.length < 50 && value.length < 200) {
        specs.push({
          key: formatSpecificationKey(key),
          value: formatSpecificationValue(value),
          category: categorizeSpecification(key)
        })
      }
    } else {
      // Try to parse "Key Value" format
      const words = trimmed.split(/\s+/)
      if (words.length >= 2) {
        const key = words[0]
        const value = words.slice(1).join(' ')
        if (key.length < 30 && value.length < 150) {
          specs.push({
            key: formatSpecificationKey(key),
            value: formatSpecificationValue(value),
            category: categorizeSpecification(key)
          })
        }
      }
    }
  }
  
  // Remove duplicates
  const uniqueSpecs = specs.filter((spec, index, self) =>
    index === self.findIndex(s => s.key === spec.key && s.value === spec.value)
  )
  
  return uniqueSpecs
}

function formatSpecificationKey(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

function formatSpecificationValue(value: string): string {
  return value.trim()
}

function categorizeSpecification(key: string): string {
  const lowerKey = key.toLowerCase()
  
  if (lowerKey.includes('brand') || lowerKey.includes('manufacturer') || lowerKey.includes('maker')) {
    return 'General'
  }
  if (lowerKey.includes('model') || lowerKey.includes('sku') || lowerKey.includes('mpn') || lowerKey.includes('part')) {
    return 'General'
  }
  if (lowerKey.includes('color') || lowerKey.includes('size') || lowerKey.includes('dimension') || lowerKey.includes('weight')) {
    return 'Physical'
  }
  if (lowerKey.includes('material') || lowerKey.includes('build') || lowerKey.includes('construction')) {
    return 'Physical'
  }
  if (lowerKey.includes('connectivity') || lowerKey.includes('connection') || lowerKey.includes('interface') || lowerKey.includes('port')) {
    return 'Connectivity'
  }
  if (lowerKey.includes('power') || lowerKey.includes('voltage') || lowerKey.includes('watt')) {
    return 'Power'
  }
  if (lowerKey.includes('performance') || lowerKey.includes('speed') || lowerKey.includes('frequency') || lowerKey.includes('capacity')) {
    return 'Performance'
  }
  if (lowerKey.includes('warranty') || lowerKey.includes('guarantee')) {
    return 'Warranty'
  }
  if (lowerKey.includes('compatible') || lowerKey.includes('support') || lowerKey.includes('works')) {
    return 'Compatibility'
  }
  
  return 'Technical'
}

export function groupSpecificationsByCategory(specs: ParsedSpecification[]): Record<string, ParsedSpecification[]> {
  const grouped: Record<string, ParsedSpecification[]> = {}
  
  specs.forEach(spec => {
    if (!grouped[spec.category]) {
      grouped[spec.category] = []
    }
    grouped[spec.category].push(spec)
  })
  
  return grouped
}
