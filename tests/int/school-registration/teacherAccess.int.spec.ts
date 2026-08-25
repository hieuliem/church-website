import type { PayloadRequest } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { getVSLTeacherClassIDs } from '@/features/school-registration/teacherAccess'

function request(role: 'editor' | 'school-teacher') {
  return {
    payload: {
      find: vi
        .fn()
        .mockResolvedValueOnce({ docs: [{ id: 12 }] })
        .mockResolvedValueOnce({ docs: [{ id: 41 }, { id: 42 }] }),
    },
    user: { id: 7, role },
  } as unknown as PayloadRequest
}

describe('VSL teacher class access', () => {
  it('returns only classes found through the linked active staff profile', async () => {
    const req = request('school-teacher')
    await expect(getVSLTeacherClassIDs(req, '2026–2027')).resolves.toEqual(['41', '42'])
    expect(req.payload.find).toHaveBeenCalledTimes(2)
    expect(req.payload.find).toHaveBeenLastCalledWith(
      expect.objectContaining({
        collection: 'school-classes',
        where: {
          and: [
            { active: { equals: true } },
            { schoolYear: { equals: '2026–2027' } },
            {
              or: [{ leadTeacher: { equals: 12 } }, { assistants: { equals: 12 } }],
            },
          ],
        },
      }),
    )
  })

  it('returns no classes for another Admin role', async () => {
    const req = request('editor')
    await expect(getVSLTeacherClassIDs(req, '2026–2027')).resolves.toEqual([])
    expect(req.payload.find).not.toHaveBeenCalled()
  })
})
