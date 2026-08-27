import type { PayloadRequest } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { vslAssistedRegistrationEndpoint } from '@/endpoints/vslAssistedRegistration'
import type { UserRole } from '@/access/roles'

function request(role?: UserRole): PayloadRequest {
  return {
    json: vi.fn().mockResolvedValue({}),
    payload: {},
    ...(role
      ? {
          user: {
            id: 7,
            role,
          },
        }
      : {}),
  } as unknown as PayloadRequest
}

describe('VSL assisted registration authorization', () => {
  it.each([
    'school-teacher',
    'editor',
    'contributor',
    'calendar-manager',
    'calendar-contributor',
  ] as const)('denies %s', async (role) => {
    const response = await vslAssistedRegistrationEndpoint.handler(request(role))

    expect(response.status).toBe(403)
    await expect(response.json()).resolves.toMatchObject({
      message: 'School Manager access required.',
    })
  })

  it('denies anonymous requests', async () => {
    const response = await vslAssistedRegistrationEndpoint.handler(request())

    expect(response.status).toBe(403)
  })

  it.each(['administrator', 'school-manager'] as const)(
    'allows %s to reach assisted-registration validation',
    async (role) => {
      const response = await vslAssistedRegistrationEndpoint.handler(request(role))

      // Empty request reaches body validation instead of authorization denial.
      expect(response.status).toBe(400)
      await expect(response.json()).resolves.toMatchObject({
        message: 'Choose a valid family registration type.',
      })
    },
  )
})
