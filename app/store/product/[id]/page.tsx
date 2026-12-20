import { Metadata } from 'next'
import ProductPageClient from './ProductPageClient'
import { getProductCondition } from '@/lib/store/product-condition'
import { toPublicProduct } from '@/lib/store/public-product'
import { publicVariants } from '@/lib/store/variants'

interface ProductPageProps {
  params: { id: string }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const productData = require('../../../../data/storage/products.json')
  const product = productData.products.find((p: any) => p.id === params.id)

  if (!product) {
    return {
      title: 'Product Not Found | INFOGRA',
      description: 'The product you are looking for does not exist.',
    }
  }

  const description = product.description 
    ? product.description.substring(0, 160)
    : `Buy ${product.name} at INFOGRA. ${product.brand} products with fast shipping across Egypt.`

  return {
    title: `${product.name} | INFOGRA`,
    description,
    openGraph: {
      title: product.name,
      description,
      type: 'website',
      url: `https://www.infogra.tech/store/product/${params.id}`,
      images: product.images && product.images[0] ? [
        {
          url: product.images[0],
          width: 1200,
          height: 630,
          alt: product.name,
        }
      ] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description,
      images: product.images && product.images[0] ? [product.images[0]] : [],
    },
    alternates: {
      canonical: `https://www.infogra.tech/store/product/${params.id}`,
    },
  }
}

export default function ProductPage({ params }: ProductPageProps) {
  const productData = require('../../../../data/storage/products.json')
  const product = productData.products.find((p: any) => p.id === params.id)
  
  if (!product) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-text-primary mb-4">Product Not Found</h1>
          <p className="text-text-secondary mb-4">The product you're looking for doesn't exist.</p>
        </div>
      </div>
    )
  }

  // Intelligent related products scoring
  const getRelatedProducts = () => {
    const candidates = productData.products.filter((item: any) => 
      item.id !== product.id && 
      item.stock > 0 &&
      item.category === product.category &&
      Array.isArray(item.images) &&
      item.images.length > 0
    )

    const scored = candidates.map((item: any) => {
      let score = 0
      
      // Same category - highest priority
      if (item.category === product.category) score += 100
      
      // Same brand - high priority
      if (item.brand === product.brand && product.brand !== 'Unknown') score += 50
      
      // Similar price range (within 50%)
      const priceDiff = Math.abs(item.price - product.price) / product.price
      if (priceDiff < 0.2) score += 30
      else if (priceDiff < 0.5) score += 15
      
      // Same subcategory if available
      if (item.subcategory && item.subcategory === product.subcategory) score += 20
      
      // Similar specifications (if available)
      if (item.specifications && product.specifications) {
        const specKeys = Object.keys(product.specifications)
        const matchingSpecs = specKeys.filter(key => item.specifications[key] === product.specifications[key])
        score += matchingSpecs.length * 5
      }
      
      // Newer products get slight boost
      if (item.isNew) score += 10
      
      // In stock gets boost
      if (item.stock > 0) score += 5
      
      return { product: item, score }
    })

    // Sort by score and take top 8
    return scored
      .sort((a: any, b: any) => b.score - a.score)
      .slice(0, 8)
      .map((item: any) => item.product)
  }

  const normalizedProduct = {
    ...toPublicProduct({ ...product, condition: getProductCondition(product) }),
    variants: publicVariants(product),
  }
  const related = getRelatedProducts().map((item: any) =>
    toPublicProduct({ ...item, condition: getProductCondition(item) })
  )

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || '',
    sku: product.sku || undefined,
    mpn: product.mpn || undefined,
    gtin: product.ean || product.upc || undefined,
    brand: product.brand && product.brand !== 'Unknown' ? { '@type': 'Brand', name: product.brand } : undefined,
    image: product.images || [],
    category: product.category,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'EGP',
      price: Number(product.price),
      availability: Number(product.stock) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: `https://www.infogra.tech/store/product/${product.id}`,
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <ProductPageClient product={normalizedProduct} related={related} />
    </>
  )
}
