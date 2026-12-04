import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  output: 'standalone',
  async redirects() {
    const removedStatePredictorSlugs = [
      'karnataka',
      'maharashtra',
      'uttar-pradesh',
      'rajasthan',
      'bihar',
      'tamil-nadu',
      'delhi',
      'west-bengal',
      'gujarat',
      'andhra-pradesh',
      'telangana',
      'kerala',
      'madhya-pradesh',
    ]

    return [
      // Deleted about page -> home
      {
        source: '/about',
        destination: '/',
        permanent: true,
      },
      // Deleted state predictor pages -> /predictor
      ...removedStatePredictorSlugs.map((state) => ({
        source: `/predictor/state-${state}`,
        destination: '/predictor',
        permanent: true,
      })),
      // Deleted city counsellor pages -> /counsellors
      {
        source: '/counsellors/mumbai',
        destination: '/counsellors',
        permanent: true,
      },
      {
        source: '/counsellors/:city',
        destination: '/counsellors',
        permanent: true,
      },
      // Removed duplicate Maharashtra counselling guides -> /counselling.
      // Keep in sync with REMOVED_COUNSELLING_SLUGS in src/lib/removed-content.ts.
      {
        source: '/counselling/jee-ug-counselling-2025-maharashtra-guidde',
        destination: '/counselling',
        permanent: true,
      },
      {
        source: '/counselling/jee-ug-counselling-2025-maharashtra-guide',
        destination: '/counselling',
        permanent: true,
      },
      // Standalone predictor category pages removed -> /predictor (the form has
      // B.Tech / B.Arch / B.Planning tabs). See REMOVED_PREDICTOR_SLUGS.
      ...['obc', 'arch', 'plan'].map((slug) => ({
        source: `/predictor/${slug}`,
        destination: '/predictor',
        permanent: true,
      })),
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.jeecounselors.com' }],
        destination: 'https://jeecounselors.com/:path*',
        permanent: true,
      },
    ]
  },
  experimental: {
    staticGenerationMaxConcurrency: 2,
    staticGenerationRetryCount: 1,
    optimizePackageImports: [
      'lucide-react',
      '@radix-ui/react-accordion',
      '@radix-ui/react-dialog',
      '@radix-ui/react-navigation-menu',
    ],
  },
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  async headers() {
    return [
      // Security headers + CDN caching for all routes
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'off' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          // CDN caches HTML for 1 hour; stale-while-revalidate allows serving stale
          // while revalidating in background for up to 1 year
          { key: 'Cache-Control', value: 'public, max-age=0, s-maxage=3600, stale-while-revalidate=31536000' },
        ],
      },
      // Media files: immutable long-term cache
      {
        source: '/api/media/file/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
