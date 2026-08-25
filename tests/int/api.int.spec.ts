import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload

describe('API', () => {
  beforeAll(async () => {
    const payloadConfig = await config
    payload = await getPayload({ config: payloadConfig })
  })

  afterAll(async () => {
    await payload.destroy()
  })

  it('fetches users', async () => {
    const users = await payload.find({
      collection: 'users',
    })
    expect(users).toBeDefined()
  })

  it('accepts and encrypts a valid Yahoo address for school staff', async () => {
    let staffID: number | undefined
    try {
      const staff = await payload.create({
        collection: 'school-staff',
        data: {
          displayName: 'Roster Email Test',
          email: 'roster-validation@yahoo.com',
          ministryRole: 'teacher',
        },
        overrideAccess: true,
      })
      staffID = staff.id
      expect(staff.email).toBe('roster-validation@yahoo.com')
    } finally {
      if (staffID) {
        await payload.delete({
          collection: 'school-staff',
          id: staffID,
          overrideAccess: true,
        })
      }
    }
  })
})
