export type SpecificationType = 'text' | 'number' | 'boolean' | 'enum' | 'multiple'

export interface SpecificationSchemaItem {
  key: string
  label: string
  type: SpecificationType
  unit?: string
}

export interface SpecificationGroup {
  title: string
  keys: string[]
}

const categorySchemas: Record<string, SpecificationSchemaItem[]> = {
  laptops: [
    ['Manufacturer','text'], ['Product Family','text'], ['Model','text'], ['Processor Manufacturer','text'], ['Processor Model','text'], ['Processor Generation','text'],
    ['Core Count','number'], ['Thread Count','number'], ['RAM Capacity','text'], ['RAM Generation','text'], ['RAM Speed','text'], ['Storage Capacity','text'],
    ['Storage Type','text'], ['Additional Storage Slots','text'], ['GPU Manufacturer','text'], ['GPU Model','text'], ['GPU Memory','text'], ['Display Size','text'],
    ['Display Resolution','text'], ['Refresh Rate','text'], ['Panel Technology','text'], ['Brightness','text'], ['Color Gamut','text'], ['Webcam','text'],
    ['Keyboard Layout','text'], ['Backlit Keyboard','boolean'], ['Wireless Connectivity','text'], ['Bluetooth Version','text'], ['Ethernet','text'],
    ['USB Ports','text'], ['USB-C','text'], ['HDMI','text'], ['Battery Capacity','text'], ['Operating System','text'], ['Dimensions','text'], ['Weight','text'],
  ].map((entry) => ({ key: String(entry[0]).replace(/[^a-zA-Z0-Z]/g, ''), label: String(entry[0]), type: entry[1] as SpecificationType })),
  processors: [
    ['Manufacturer','text'], ['Product Family','text'], ['Model','text'], ['Generation','text'], ['Architecture','text'], ['Socket','text'], ['Core Count','number'],
    ['Thread Count','number'], ['Base Frequency','text'], ['Maximum Boost Frequency','text'], ['L2 Cache','text'], ['L3 Cache','text'], ['TDP','text'],
    ['Maximum Operating Temperature','text'], ['Integrated Graphics','text'], ['Memory Support','text'], ['Memory Channels','number'], ['PCIe Version','text'],
    ['PCIe Lanes','number'], ['Instruction Sets','multiple'], ['Packaging','text'], ['Compatibility','text'],
  ].map((entry) => ({ key: String(entry[0]).replace(/[^a-zA-Z0-Z]/g, ''), label: String(entry[0]), type: entry[1] as SpecificationType })),
  'graphics-cards': [
    ['Manufacturer','text'], ['GPU Chipset','text'], ['GPU Model','text'], ['Architecture','text'], ['CUDA Cores','number'], ['Stream Processors','number'],
    ['Core Clock','text'], ['Boost Clock','text'], ['VRAM Capacity','text'], ['VRAM Type','text'], ['Memory Bus','text'], ['Memory Bandwidth','text'],
    ['Interface','text'], ['PCIe Generation','text'], ['Display Outputs','text'], ['Maximum Resolution','text'], ['Maximum Displays','number'],
    ['Power Connectors','text'], ['Recommended PSU','text'], ['Typical Board Power','text'], ['Dimensions','text'], ['Slot Thickness','text'],
    ['Cooling System','text'], ['Supported Technologies','multiple'],
  ].map((entry) => ({ key: String(entry[0]).replace(/[^a-zA-Z0-Z]/g, ''), label: String(entry[0]), type: entry[1] as SpecificationType })),
  motherboards: [
    ['Manufacturer','text'], ['Model','text'], ['Chipset','text'], ['CPU Socket','text'], ['Supported Processors','text'], ['Form Factor','text'],
    ['RAM Generation','text'], ['RAM Slots','number'], ['Maximum RAM','text'], ['Memory Speeds','text'], ['PCIe Slots','text'], ['M2 Slots','text'],
    ['SATA Ports','number'], ['USB Ports','text'], ['Ethernet','text'], ['Ethernet Speed','text'], ['WiFi','text'], ['Bluetooth','text'],
    ['Audio Chipset','text'], ['BIOS Features','text'], ['Power Connectors','text'], ['Dimensions','text'],
  ].map((entry) => ({ key: String(entry[0]).replace(/[^a-zA-Z0-Z]/g, ''), label: String(entry[0]), type: entry[1] as SpecificationType })),
  ram: [
    ['Manufacturer','text'], ['Product Series','text'], ['Model','text'], ['Capacity','text'], ['DDR Generation','text'], ['Speed','text'], ['Timings','text'],
    ['CAS Latency','text'], ['Voltage','text'], ['Module Type','text'], ['Number of Modules','number'], ['ECC','boolean'], ['Registered','boolean'],
    ['Heat Spreader','text'], ['Compatibility','text'],
  ].map((entry) => ({ key: String(entry[0]).replace(/[^a-zA-Z0-Z]/g, ''), label: String(entry[0]), type: entry[1] as SpecificationType })),
  storage: [
    ['Manufacturer','text'], ['Model','text'], ['Capacity','text'], ['Storage Type','text'], ['Interface','text'], ['Form Factor','text'],
    ['Sequential Read','text'], ['Sequential Write','text'], ['Random Read','text'], ['Random Write','text'], ['NAND Type','text'], ['Cache','text'],
    ['Endurance','text'], ['MTBF','text'], ['Dimensions','text'], ['Warranty','text'],
  ].map((entry) => ({ key: String(entry[0]).replace(/[^a-zA-Z0-Z]/g, ''), label: String(entry[0]), type: entry[1] as SpecificationType })),
  monitors: [
    ['Manufacturer','text'], ['Model','text'], ['Screen Size','text'], ['Panel Type','text'], ['Resolution','text'], ['Aspect Ratio','text'],
    ['Refresh Rate','text'], ['Response Time','text'], ['Brightness','text'], ['Contrast Ratio','text'], ['Color Coverage','text'], ['HDR','text'],
    ['Adaptive Sync','text'], ['Viewing Angles','text'], ['Ports','text'], ['Stand Adjustment','text'], ['VESA Mount','text'], ['Dimensions','text'], ['Weight','text'],
  ].map((entry) => ({ key: String(entry[0]).replace(/[^a-zA-Z0-Z]/g, ''), label: String(entry[0]), type: entry[1] as SpecificationType })),
  'routers-networking': [
    ['Manufacturer','text'], ['Model','text'], ['Device Type','text'], ['Port Count','number'], ['Ethernet Speed','text'], ['Switching Capacity','text'],
    ['Forwarding Rate','text'], ['WiFi Standard','text'], ['Frequency Bands','text'], ['Antenna Configuration','text'], ['PoE Support','boolean'],
    ['PoE Budget','text'], ['Management','text'], ['VLAN Support','text'], ['Dimensions','text'], ['Power Requirements','text'],
  ].map((entry) => ({ key: String(entry[0]).replace(/[^a-zA-Z0-Z]/g, ''), label: String(entry[0]), type: entry[1] as SpecificationType })),
  keyboards: [
    ['Manufacturer','text'], ['Model','text'], ['Connection Type','text'], ['Interface','text'], ['Switch Technology','text'], ['Layout','text'],
    ['Language','text'], ['Backlighting','text'], ['Battery Life','text'], ['Battery Type','text'], ['Compatibility','text'], ['Dimensions','text'], ['Weight','text'],
  ].map((entry) => ({ key: String(entry[0]).replace(/[^a-zA-Z0-Z]/g, ''), label: String(entry[0]), type: entry[1] as SpecificationType })),
  mice: [
    ['Manufacturer','text'], ['Model','text'], ['Connection Type','text'], ['Interface','text'], ['Sensor','text'], ['DPI','text'], ['Polling Rate','text'],
    ['Switches','text'], ['Battery Life','text'], ['Battery Type','text'], ['Compatibility','text'], ['Dimensions','text'], ['Weight','text'],
  ].map((entry) => ({ key: String(entry[0]).replace(/[^a-zA-Z0-Z]/g, ''), label: String(entry[0]), type: entry[1] as SpecificationType })),
  headsets: [
    ['Manufacturer','text'], ['Model','text'], ['Connection Type','text'], ['Driver Size','text'], ['Frequency Response','text'], ['Microphone','text'],
    ['Noise Cancellation','text'], ['Wireless Standard','text'], ['Battery Life','text'], ['Compatibility','text'], ['Weight','text'],
  ].map((entry) => ({ key: String(entry[0]).replace(/[^a-zA-Z0-Z]/g, ''), label: String(entry[0]), type: entry[1] as SpecificationType })),
  accessories: [
    ['Manufacturer','text'], ['Model','text'], ['Product Type','text'], ['Connection Type','text'], ['Interface','text'], ['Compatibility','text'],
    ['Power Requirements','text'], ['Cable Length','text'], ['Dimensions','text'], ['Weight','text'], ['Included Accessories','multiple'],
  ].map((entry) => ({ key: String(entry[0]).replace(/[^a-zA-Z0-Z]/g, ''), label: String(entry[0]), type: entry[1] as SpecificationType })),
}

export function getSpecificationSchema(category: string) {
  return categorySchemas[String(category || '').toLowerCase()] || [
    { key: 'Manufacturer', label: 'Manufacturer', type: 'text' as SpecificationType },
    { key: 'Model', label: 'Model', type: 'text' as SpecificationType },
    { key: 'ProductType', label: 'Product Type', type: 'text' as SpecificationType },
    { key: 'Compatibility', label: 'Compatibility', type: 'text' as SpecificationType },
    { key: 'Dimensions', label: 'Dimensions', type: 'text' as SpecificationType },
    { key: 'Weight', label: 'Weight', type: 'text' as SpecificationType },
  ]
}

export function normalizeSpecificationValue(value: unknown) {
  if (value === null || value === undefined) return ''
  if (Array.isArray(value)) return value.map(String).filter(Boolean).join(', ')
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return String(value).trim()
}

export function getSpecificationEntries(product: any) {
  const specs = product?.specifications
  if (!specs || typeof specs !== 'object') return [] as Array<{ key: string; label: string; value: string }>

  const entries: Array<{ key: string; label: string; value: string }> = []
  const schemaKeys = new Set(getSpecificationSchema(product.category).map((item) => item.key))
  for (const [key, rawValue] of Object.entries(specs)) {
    const value = normalizeSpecificationValue(rawValue)
    if (!value) continue
    const schemaItem = getSpecificationSchema(product.category).find((item) => item.key === key || item.label === key)
    entries.push({ key, label: schemaItem?.label || key.replace(/([A-Z])/g, ' $1').trim(), value })
  }
  if (Object.keys(specs).length === 0) return entries
  const knownKeys = new Set(entries.map((entry) => entry.key))
  for (const schemaItem of getSpecificationSchema(product.category)) {
    if (!knownKeys.has(schemaItem.key) && !knownKeys.has(schemaItem.label)) continue
  }
  return entries
}

export function getProductCompleteness(product: any) {
  const available = getSpecificationEntries(product).length
  const schemaSize = getSpecificationSchema(product.category).length
  const ratio = schemaSize > 0 ? available / schemaSize : 0
  if (ratio >= 0.5 && available >= 8) return { status: 'complete', available, schemaSize }
  if (available > 0) return { status: 'partial', available, schemaSize }
  return { status: 'missing', available, schemaSize }
}
