/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.LOCAL_NEXT_DIST_DIR || '.next',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'kimostore.net',
        pathname: '/cdn/shop/files/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.shopify.com',
        pathname: '/s/files/**',
      },
      {
        protocol: 'https',
        hostname: 'elhamdstore.com',
        pathname: '/**',
      },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion', 'three'],
    // Hostinger builds Next.js with output:'standalone'; make sure the on-disk
    // product catalog (read via fs at request time) is traced into every
    // function/route that needs it.
    outputFileTracingIncludes: {
      '/api/*': ['./data/**/*'],
      '/api/*/*': ['./data/**/*'],
      '/api/*/*/*': ['./data/**/*'],
      '/api/*/*/*/*': ['./data/**/*'],
      '/store/product/*': ['./data/**/*'],
      '/store/categories': ['./data/**/*'],
      '/sitemap.xml': ['./data/**/*'],
    },
  },
  webpack: (config, { isServer }) => {
    config.resolve.fallback = {
      fs: false,
      net: false,
      tls: false,
    }
    // Performance optimization
    config.optimization = {
      ...config.optimization,
      splitChunks: {
        chunks: 'all',
        cacheGroups: {
          three: {
            test: /[\\/]node_modules[\\/](three|@react-three\/fiber|@react-three\/drei)[\\/]/,
            name: 'three-vendor',
            priority: 10,
          },
          ui: {
            test: /[\\/]node_modules[\\/](@radix-ui|framer-motion)[\\/]/,
            name: 'ui-vendor',
            priority: 9,
          },
        },
      },
    }
    return config
  },
  transpilePackages: ['three', '@react-three/fiber', '@react-three/drei'],
  swcMinify: true,
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  async headers() {
    const isDev = process.env.NODE_ENV !== 'production'
    const csp = [
      "default-src 'self'",
      // Next.js injects inline bootstrap scripts; JSON-LD blocks are inline too.
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
      "style-src 'self' 'unsafe-inline'",
      // Product/brand images come from supplier CDNs and CDNs like Wikimedia.
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' https://www.infogra.tech https://infogra.tech",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join('; ')

    return [
      ...(isDev
        ? [{
            source: '/api/:path*',
            headers: [
              { key: 'Access-Control-Allow-Origin', value: 'http://localhost:8081' },
              { key: 'Access-Control-Allow-Methods', value: 'GET, POST, OPTIONS' },
              { key: 'Access-Control-Allow-Headers', value: 'Accept, Content-Type' },
              { key: 'Vary', value: 'Origin' },
            ],
          }]
        : []),
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
          ...(isDev
            ? []
            : [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }]),
        ],
      },
    ]
  },
}

module.exports = nextConfig
