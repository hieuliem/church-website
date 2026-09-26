import type { NextConfig } from 'next'

export const rewrites: NextConfig['rewrites'] = async () => ({
  beforeFiles: [
    {
      source: '/',
      has: [
        {
          type: 'host',
          value: '(?<ministrySlug>(?!www\\.)[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)\\.chungnhan\\.org',
        },
      ],
      destination: '/ministry-sites/:ministrySlug',
    },
  ],
  afterFiles: [],
  fallback: [],
})
