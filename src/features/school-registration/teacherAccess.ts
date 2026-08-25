import type { PayloadRequest, Where } from 'payload'

import { hasRole } from '@/access/roles'

export async function getVSLTeacherClassIDs(
  req: PayloadRequest,
  schoolYear: string,
): Promise<string[]> {
  if (!hasRole(req.user, ['school-teacher']) || !req.user?.id) return []

  const staff = await req.payload.find({
    collection: 'school-staff',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    pagination: false,
    req,
    where: {
      and: [{ active: { equals: true } }, { userAccount: { equals: req.user.id } }],
    },
  })
  const staffID = staff.docs[0]?.id
  if (!staffID) return []

  const where: Where = {
    and: [
      { active: { equals: true } },
      { schoolYear: { equals: schoolYear } },
      {
        or: [{ leadTeacher: { equals: staffID } }, { assistants: { equals: staffID } }],
      },
    ],
  }
  const classes = await req.payload.find({
    collection: 'school-classes',
    depth: 0,
    limit: 500,
    overrideAccess: true,
    pagination: false,
    req,
    where,
  })
  return classes.docs.map((entry) => String(entry.id))
}
