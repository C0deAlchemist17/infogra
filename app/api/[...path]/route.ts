import { NextRequest, NextResponse } from 'next/server'
import * as adminLogin from '@/lib/api-handlers/admin/login/handler'
import * as adminProducts from '@/lib/api-handlers/admin/products/handler'
import * as adminProductsBulk from '@/lib/api-handlers/admin/products/bulk/handler'
import * as adminProductsCheckDuplicates from '@/lib/api-handlers/admin/products/check-duplicates/handler'
import * as adminProductsExport from '@/lib/api-handlers/admin/products/export/handler'
import * as adminProductsGenerateBarcode from '@/lib/api-handlers/admin/products/generate-barcode/handler'
import * as adminProductsGenerateSku from '@/lib/api-handlers/admin/products/generate-sku/handler'
import * as adminProductsImages from '@/lib/api-handlers/admin/products/images/handler'
import * as adminProductsImagesUpload from '@/lib/api-handlers/admin/products/images/upload/handler'
import * as adminProductsImport from '@/lib/api-handlers/admin/products/import/handler'
import * as adminProductsReports from '@/lib/api-handlers/admin/products/reports/handler'
import * as adminProductsStats from '@/lib/api-handlers/admin/products/stats/handler'
import * as adminProductsStock from '@/lib/api-handlers/admin/products/stock/handler'
import * as adminProductsStockTransfers from '@/lib/api-handlers/admin/products/stock-transfers/handler'
import * as adminProductsSuppliers from '@/lib/api-handlers/admin/products/suppliers/handler'
import * as adminProductsTags from '@/lib/api-handlers/admin/products/tags/handler'
import * as aiShoppingTools from '@/lib/api-handlers/ai/shopping-tools/handler'
import * as batchKimoImport from '@/lib/api-handlers/batch-kimo-import/handler'
import * as contact from '@/lib/api-handlers/contact/handler'
import * as elhamdDiscoveryOnly from '@/lib/api-handlers/elhamd-discovery-only/handler'
import * as elhamdExhaustiveDiscovery from '@/lib/api-handlers/elhamd-exhaustive-discovery/handler'
import * as fullElhamdCatalog from '@/lib/api-handlers/full-elhamd-catalog/handler'
import * as fullKimoCatalog from '@/lib/api-handlers/full-kimo-catalog/handler'
import * as fullKimoImport from '@/lib/api-handlers/full-kimo-import/handler'
import * as inspectElhamd from '@/lib/api-handlers/inspect-elhamd/handler'
import * as inspectKimo from '@/lib/api-handlers/inspect-kimo/handler'
import * as inspectKimoStructure from '@/lib/api-handlers/inspect-kimo-structure/handler'
import * as jobs from '@/lib/api-handlers/jobs/handler'
import * as kimoDiscoveryOnly from '@/lib/api-handlers/kimo-discovery-only/handler'
import * as kimoExhaustiveDiscovery from '@/lib/api-handlers/kimo-exhaustive-discovery/handler'
import * as kimoImport from '@/lib/api-handlers/kimo-import/handler'
import * as kimoScan from '@/lib/api-handlers/kimo-scan/handler'
import * as mergeCatalogs from '@/lib/api-handlers/merge-catalogs/handler'
import * as parallelElhamdImport from '@/lib/api-handlers/parallel-elhamd-import/handler'
import * as parallelKimoImport from '@/lib/api-handlers/parallel-kimo-import/handler'
import * as pcBuilder from '@/lib/api-handlers/pc-builder/handler'
import * as products from '@/lib/api-handlers/products/handler'
import * as storeProductCompleteness from '@/lib/api-handlers/store/product-completeness/handler'
import * as storeProducts from '@/lib/api-handlers/store/products/handler'
import * as testElhamdScraper from '@/lib/api-handlers/test-elhamd-scraper/handler'
import * as testImport from '@/lib/api-handlers/test-import/handler'
import * as testImport100 from '@/lib/api-handlers/test-import-100/handler'
import * as testImport25 from '@/lib/api-handlers/test-import-25/handler'
import * as testKimoScraper from '@/lib/api-handlers/test-kimo-scraper/handler'
import * as adminServices from '@/lib/api-handlers/admin/services/handler'
import * as adminServiceCategories from '@/lib/api-handlers/admin/service-categories/handler'
import * as adminServiceRequests from '@/lib/api-handlers/admin/service-requests/handler'
import * as adminActivity from '@/lib/api-handlers/admin/activity/handler'
import * as adminOverview from '@/lib/api-handlers/admin/overview/handler'
import * as publicServices from '@/lib/api-handlers/services/handler'
import * as publicServiceRequests from '@/lib/api-handlers/service-requests/handler'
import * as adminUsers from '@/lib/api-handlers/admin/users/handler'
import * as adminCategories from '@/lib/api-handlers/admin/categories/handler'
import * as adminBrands from '@/lib/api-handlers/admin/brands/handler'
import * as adminFilters from '@/lib/api-handlers/admin/filters/handler'
import * as adminFiltersPreview from '@/lib/api-handlers/admin/filters/preview/handler'
import * as adminContactEnquiries from '@/lib/api-handlers/admin/contact-enquiries/handler'

type ApiMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS'
type ApiHandler = (request: NextRequest) => Response | Promise<Response>
type ApiRoute = Partial<Record<ApiMethod, ApiHandler>>

const apiRoutes: Record<string, ApiRoute> = {
  'admin/login': adminLogin,
  'admin/products': adminProducts,
  'admin/products/bulk': adminProductsBulk,
  'admin/products/check-duplicates': adminProductsCheckDuplicates,
  'admin/products/export': adminProductsExport,
  'admin/products/generate-barcode': adminProductsGenerateBarcode,
  'admin/products/generate-sku': adminProductsGenerateSku,
  'admin/products/images': adminProductsImages,
  'admin/products/images/upload': adminProductsImagesUpload,
  'admin/products/import': adminProductsImport,
  'admin/products/reports': adminProductsReports,
  'admin/products/stats': adminProductsStats,
  'admin/products/stock': adminProductsStock,
  'admin/products/stock-transfers': adminProductsStockTransfers,
  'admin/products/suppliers': adminProductsSuppliers,
  'admin/products/tags': adminProductsTags,
  'admin/services': adminServices,
  'admin/service-categories': adminServiceCategories,
  'admin/service-requests': adminServiceRequests,
  'admin/activity': adminActivity,
  'admin/overview': adminOverview,
  'admin/users': adminUsers,
  'admin/categories': adminCategories,
  'admin/brands': adminBrands,
  'admin/filters': adminFilters,
  'admin/filters/preview': adminFiltersPreview,
  'admin/contact-enquiries': adminContactEnquiries,
  services: publicServices,
  'service-requests': publicServiceRequests,
  'ai/shopping-tools': aiShoppingTools,
  'batch-kimo-import': batchKimoImport,
  contact,
  'elhamd-discovery-only': elhamdDiscoveryOnly,
  'elhamd-exhaustive-discovery': elhamdExhaustiveDiscovery,
  'full-elhamd-catalog': fullElhamdCatalog,
  'full-kimo-catalog': fullKimoCatalog,
  'full-kimo-import': fullKimoImport,
  'inspect-elhamd': inspectElhamd,
  'inspect-kimo': inspectKimo,
  'inspect-kimo-structure': inspectKimoStructure,
  jobs,
  'kimo-discovery-only': kimoDiscoveryOnly,
  'kimo-exhaustive-discovery': kimoExhaustiveDiscovery,
  'kimo-import': kimoImport,
  'kimo-scan': kimoScan,
  'merge-catalogs': mergeCatalogs,
  'parallel-elhamd-import': parallelElhamdImport,
  'parallel-kimo-import': parallelKimoImport,
  'pc-builder': pcBuilder,
  products,
  'store/product-completeness': storeProductCompleteness,
  'store/products': storeProducts,
  'test-elhamd-scraper': testElhamdScraper,
  'test-import': testImport,
  'test-import-100': testImport100,
  'test-import-25': testImport25,
  'test-kimo-scraper': testKimoScraper,
}

function getRoutePath(request: NextRequest) {
  return request.nextUrl.pathname
    .replace(/^\/api\/?/, '')
    .replace(/\/+$/, '')
}

function getAllowedMethods(route: ApiRoute) {
  const methods: string[] = []
  if (route.GET) methods.push('GET', 'HEAD')
  methods.push('OPTIONS')
  if (route.POST) methods.push('POST')
  if (route.PUT) methods.push('PUT')
  if (route.DELETE) methods.push('DELETE')
  if (route.PATCH) methods.push('PATCH')
  return methods
}

async function dispatch(request: NextRequest, method: ApiMethod) {
  const route = apiRoutes[getRoutePath(request)]
  if (!route) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  if (method === 'OPTIONS') {
    return new NextResponse(null, {
      status: 204,
      headers: { Allow: getAllowedMethods(route).join(', ') },
    })
  }

  const handler = route[method]
  if (!handler) {
    return new NextResponse(null, {
      status: 405,
      headers: { Allow: getAllowedMethods(route).join(', ') },
    })
  }

  return handler(request)
}

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = (request: NextRequest) => dispatch(request, 'GET')
export const POST = (request: NextRequest) => dispatch(request, 'POST')
export const PUT = (request: NextRequest) => dispatch(request, 'PUT')
export const PATCH = (request: NextRequest) => dispatch(request, 'PATCH')
export const DELETE = (request: NextRequest) => dispatch(request, 'DELETE')
export const OPTIONS = (request: NextRequest) => dispatch(request, 'OPTIONS')
