import type { NextConfig } from 'next'

export const rewrites: NextConfig['rewrites'] = async () => ({
  beforeFiles: [
    {
      source: '/',
      has: [
        {
          type: 'host',
          value: 'vsl.chungnhan.org',
        },
      ],
      destination: '/ministries/truong-thanh-vinh-son-liem',
    },
  ],
  afterFiles: [],
  fallback: [],
})
