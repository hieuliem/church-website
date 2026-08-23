import { describe, expect, it } from 'vitest'

import {
  createVSLOpaqueToken,
  getCookieValue,
  hashVSLAccessToken,
} from '@/features/school-registration/portalSession'

describe('VSL returning-family session', () => {
  it('creates high-entropy opaque session values', () => {
    const first = createVSLOpaqueToken()
    const second = createVSLOpaqueToken()
    expect(first).not.toBe(second)
    expect(first.length).toBeGreaterThanOrEqual(40)
  })

  it('stores only a one-way digest of an email-link token', () => {
    const token = 'unguessable-token'
    expect(hashVSLAccessToken(token)).not.toContain(token)
    expect(hashVSLAccessToken(token)).toBe(hashVSLAccessToken(token))
  })

  it('reads the exact cookie without matching similarly named cookies', () => {
    expect(
      getCookieValue('other=1; vsl-family-session=abc.def; another=2', 'vsl-family-session'),
    ).toBe('abc.def')
    expect(getCookieValue('not-vsl-family-session=nope', 'vsl-family-session')).toBeUndefined()
  })
})
