import { siteConfig } from '@/lib/navigation'

export interface WhatsAppOrderItem {
  name: string
  sku: string
  quantity: number
  price: number
  url: string
}

export function generateWhatsAppOrderMessage(
  items: WhatsAppOrderItem[],
  orderReference?: string
): string {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  
  let message = `Hello INFOGRA!\n\n`
  message += `I would like to order the following items:\n\n`
  
  items.forEach((item, index) => {
    message += `${index + 1}. ${item.name}\n`
    message += `   SKU: ${item.sku}\n`
    message += `   Quantity: ${item.quantity}\n`
    message += `   Price: EGP ${item.price.toLocaleString()}\n`
    message += `   Link: ${item.url}\n\n`
  })
  
  message += `---\n`
  message += `Total: EGP ${total.toLocaleString()}\n\n`
  
  if (orderReference) {
    message += `Order Reference: ${orderReference}\n`
  }
  
  message += `Please confirm availability and ordering details.\n\n`
  message += `Thank you!`
  
  return message
}

export function generateWhatsAppOrderMessageSingle(
  productName: string,
  sku: string,
  quantity: number,
  price: number,
  productUrl: string
): string {
  const total = price * quantity
  
  let message = `Hello INFOGRA!\n\n`
  message += `I would like to order the following product:\n\n`
  message += `Product: ${productName}\n`
  message += `SKU: ${sku}\n`
  message += `Quantity: ${quantity}\n`
  message += `Price: EGP ${price.toLocaleString()}\n`
  message += `Total: EGP ${total.toLocaleString()}\n\n`
  message += `Product link:\n${productUrl}\n\n`
  message += `Please confirm availability and ordering details.\n\n`
  message += `Thank you!`
  
  return message
}

export function openWhatsAppOrder(message: string): void {
  const whatsappNumber = siteConfig.whatsapp
  const encodedMessage = encodeURIComponent(message)
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`
  
  window.open(whatsappUrl, '_blank')
}
