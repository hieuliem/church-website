import type { NextConfig } from 'next'

// Add an alias here when a subdomain differs from the ministry's CMS slug.
const ministrySlugAliases: Record<string, string> = {
  seraphim: 'ca-doan-seraphim',
  vsl: 'truong-thanh-vinh-son-liem',
}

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
      destination: '/ministries/:ministrySlug',
    },
    // beforeFiles continues matching after the host rewrite, resolving short aliases.
    ...Object.entries(ministrySlugAliases).map(([alias, slug]) => ({
      source: `/ministries/${alias}`,
      destination: `/ministries/${slug}`,
    })),
  ],
  afterFiles: [],
  fallback: [],
})
