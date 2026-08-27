import type { PayloadRequest } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { getAuthenticatedVSLFamily } from '@/features/school-registration/portalServer'
import {
  hashVSLAccessToken,
  VSL_FAMILY_SESSION_COOKIE,
} from '@/features/school-registration/portalSession'

function requestWithFamily(family: {
  status: 'active' | 'inactive' | 'pending-review'
  emailVerifiedAt?: string | null
}) {
  const sessionToken = 'test-session-token'

  const req = {
    headers: new Headers({
      cookie: `${VSL_FAMILY_SESSION_COOKIE}=${sessionToken}`,
    }),
    payload: {
      find: vi.fn().mockResolvedValue({
        docs: [
          {
            id: 11,
            family: 42,
            tokenHash: hashVSLAccessToken(sessionToken),
            expiresAt: new Date(Date.now() + 60_000).toISOString(),
          },
        ],
      }),
      findByID: vi.fn().mockResolvedValue({
        id: 42,
        schoolFamilyID: 'VSL-F-TEST12345678',
        familyRegistrationType: 'non-parish',
        status: family.status,
        emailVerifiedAt: family.emailVerifiedAt,
      }),
    },
  } as unknown as PayloadRequest

  return req
}

describe('VSL authenticated family portal guard', () => {
  it('allows an active family with verified parent email', async () => {
    const req = requestWithFamily({
      status: 'active',
      emailVerifiedAt: '2026-08-27T12:00:00.000Z',
    })

    await expect(getAuthenticatedVSLFamily(req)).resolves.toMatchObject({
      id: 42,
      status: 'active',
    })
  })

  it('denies an active staff-assisted family whose parent email is not verified', async () => {
    const req = requestWithFamily({
      status: 'active',
      emailVerifiedAt: null,
    })

    await expect(getAuthenticatedVSLFamily(req)).resolves.toBeNull()
  })

  it('denies a verified family that is not active', async () => {
    const req = requestWithFamily({
      status: 'pending-review',
      emailVerifiedAt: '2026-08-27T12:00:00.000Z',
    })

    await expect(getAuthenticatedVSLFamily(req)).resolves.toBeNull()
  })
})
