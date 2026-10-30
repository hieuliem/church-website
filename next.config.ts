import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)
import { redirects } from './redirects'
import { rewrites } from './rewrites'

const nextConfig: NextConfig = {
  allowedDevOrigins: ['ellbee.chungnhan.org', 'seraphim.chungnhan.org', 'www.chungnhan.org'],
  output: 'standalone',
  outputFileTracingIncludes: {
    '/*': ['./src/assets/fonts/be-vietnam-pro/*.ttf'],
  },
  // Temporarily required on Windows until Next.js fixes Turbopack Sass resolution.
  // See: https://github.com/vercel/next.js/issues/86431
  sassOptions: {
    loadPaths: ['./node_modules/@payloadcms/ui/dist/scss/'],
  },
  images: {
    // Payload generates responsive WebP files on upload; serve them directly.
    unoptimized: true,
    localPatterns: [
      {
        pathname: '/images/brand/**',
        search: '',
      },
      {
        pathname: '/images/ministries-community-montage.png',
        search: '',
      },
      {
        pathname: '/api/media/file/**',
      },
    ],
    qualities: [100],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'loi-nhap-the.com',
        pathname: '/wp-content/**',
      },
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  reactStrictMode: true,
  redirects,
  rewrites,
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
