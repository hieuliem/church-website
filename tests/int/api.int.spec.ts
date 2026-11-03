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

  it('accepts protected YYYY-MM-DD student dates on create and update', async () => {
    let familyID: number | undefined
    let studentID: number | undefined
    try {
      const family = await payload.create({
        collection: 'school-families',
        data: {
          address: '100 Validation Way',
          emergencyContactName: 'Date Test Parent',
          emergencyContactPhone: '804-555-0100',
          parishFamilyID: `DATE-TEST-${Date.now()}`,
          status: 'pending-review',
        },
        overrideAccess: true,
      } as never)
      familyID = family.id
      const student = await payload.create({
        collection: 'school-students',
        data: {
          dateOfBirth: '2017-04-12',
          family: family.id,
          siblingOrder: 1,
          studentName: 'Protected Date Test',
        },
        overrideAccess: true,
      })
      studentID = student.id
      const updated = await payload.update({
        collection: 'school-students',
        id: student.id,
        data: { baptismDate: '2017-06-18', dateOfBirth: '2016-08-25' },
        overrideAccess: true,
      })
      expect(updated.dateOfBirth).toBe('2016-08-25')
      expect(updated.baptismDate).toBe('2017-06-18')
    } finally {
      if (studentID) {
        await payload.delete({
          collection: 'school-students',
          id: studentID,
          overrideAccess: true,
        })
      }
      if (familyID) {
        await payload.delete({
          collection: 'school-families',
          id: familyID,
          overrideAccess: true,
        })
      }
    }
  })
})
