import type { PayloadRequest } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { vslSchoolExportEndpoint } from '@/endpoints/vslSchoolData'

function teacherRequest(scope: string, classID?: string): PayloadRequest {
  const searchParams = new URLSearchParams({ schoolYear: '2026–2027', scope })
  if (classID) searchParams.set('classID', classID)
  return {
    payload: {
      find: vi
        .fn()
        .mockResolvedValueOnce({ docs: [{ id: 12 }] })
        .mockResolvedValueOnce({ docs: [{ id: 99 }] }),
    },
    searchParams,
    user: { id: 7, role: 'school-teacher' },
  } as unknown as PayloadRequest
}

describe('VSL School Teacher roster exports', () => {
  it('denies emergency and full-school exports', async () => {
    const response = await vslSchoolExportEndpoint.handler(teacherRequest('emergency-roster', '41'))
    expect(response.status).toBe(403)
    await expect(response.json()).resolves.toMatchObject({
      message: 'School Teachers may export only an assigned minimal class roster.',
    })
  })

  it('requires one explicit class', async () => {
    const response = await vslSchoolExportEndpoint.handler(teacherRequest('minimal-roster'))
    expect(response.status).toBe(403)
  })

  it('denies a minimal roster for another teacher’s class', async () => {
    const req = teacherRequest('minimal-roster', '41')
    const response = await vslSchoolExportEndpoint.handler(req)
    expect(response.status).toBe(403)
    await expect(response.json()).resolves.toMatchObject({
      message: 'This class is not assigned to your School Staff profile.',
    })
    expect(req.payload.find).toHaveBeenCalledTimes(2)
  })
})
