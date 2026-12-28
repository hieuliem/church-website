import { describe, expect, it } from 'vitest'

import { resolveCloudflareAnalyticsToken } from '@/features/analytics/CloudflareWebAnalytics'

describe('Cloudflare Web Analytics token resolution', () => {
  const sampleToken = 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4'

  it('returns the trimmed token for public non-local requests', () => {
    expect(
      resolveCloudflareAnalyticsToken({
        rawToken: `  ${sampleToken}  `,
        isDraftMode: false,
        isLocalHost: false,
      }),
    ).toBe(sampleToken)
  })

  it('skips loading on localhost or in draft mode', () => {
    expect(
      resolveCloudflareAnalyticsToken({
        rawToken: sampleToken,
        isDraftMode: false,
        isLocalHost: true,
      }),
    ).toBeNull()

    expect(
      resolveCloudflareAnalyticsToken({
        rawToken: sampleToken,
        isDraftMode: true,
        isLocalHost: false,
      }),
    ).toBeNull()
  })

  it('returns null when unset or malformed', () => {
    expect(
      resolveCloudflareAnalyticsToken({
        rawToken: '',
        isDraftMode: false,
        isLocalHost: false,
      }),
    ).toBeNull()

    expect(
      resolveCloudflareAnalyticsToken({
        rawToken: 'short',
        isDraftMode: false,
        isLocalHost: false,
      }),
    ).toBeNull()

    expect(
      resolveCloudflareAnalyticsToken({
        rawToken: 'invalid token with spaces!!',
        isDraftMode: false,
        isLocalHost: false,
      }),
    ).toBeNull()
  })
})
