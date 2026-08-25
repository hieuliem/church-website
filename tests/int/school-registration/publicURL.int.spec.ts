import { afterEach, describe, expect, it, vi } from 'vitest'

import { getVSLPublicURL } from '@/features/school-registration/publicURL'

describe('VSL public URL', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('uses the dedicated VSL subdomain when configured', () => {
    vi.stubEnv('VSL_PUBLIC_URL', 'https://vsl.chungnhan.org')
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'https://chungnhan.org')

    expect(getVSLPublicURL().toString()).toBe('https://vsl.chungnhan.org/')
  })

  it('falls back to the ministry path on the main site', () => {
    vi.stubEnv('VSL_PUBLIC_URL', '')
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'https://chungnhan.org')

    expect(getVSLPublicURL().toString()).toBe(
      'https://chungnhan.org/ministries/truong-thanh-vinh-son-liem',
    )
  })
})
