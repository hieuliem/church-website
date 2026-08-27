import type { PayloadRequest } from 'payload'

import { getCookieValue, hashVSLAccessToken, VSL_FAMILY_SESSION_COOKIE } from './portalSession'

export async function getAuthenticatedVSLFamily(req: PayloadRequest) {
  const cookie = getCookieValue(req.headers.get('cookie'), VSL_FAMILY_SESSION_COOKIE)
  if (!cookie) return null

  const sessions = await req.payload.find({
    collection: 'school-family-sessions',
    limit: 1,
    overrideAccess: true,
    where: {
      and: [
        { tokenHash: { equals: hashVSLAccessToken(cookie) } },
        { expiresAt: { greater_than: new Date().toISOString() } },
        { revokedAt: { exists: false } },
      ],
    },
  })
  const session = sessions.docs[0]
  if (!session) return null

  try {
    const familyID = typeof session.family === 'object' ? session.family.id : session.family
    const family = await req.payload.findByID({
      collection: 'school-families',
      id: familyID,
      overrideAccess: true,
    })

    return family.status === 'active' && Boolean(family.emailVerifiedAt) ? family : null
  } catch {
    return null
  }
}
