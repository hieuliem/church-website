import type { PayloadRequest } from 'payload'

import { hashVSLAccessToken } from './portalSession'

export const VSL_PRIVATE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, noarchive',
}

type RateLimitPurpose =
  'access-request' | 'access-redemption' | 'registration' | 'registration-redemption'

function getRequestIP(req: PayloadRequest): string {
  return (
    req.headers.get('x-vercel-forwarded-for') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  )
}

export function hasAllowedVSLOrigin(req: PayloadRequest): boolean {
  const origin = req.headers.get('origin')
  if (!origin) return true

  try {
    const originURL = new URL(origin)
    const requestHost = req.headers.get('host')
    const configuredHost = process.env.NEXT_PUBLIC_SERVER_URL
      ? new URL(process.env.NEXT_PUBLIC_SERVER_URL).host
      : null

    return originURL.host === requestHost || originURL.host === configuredHost
  } catch {
    return false
  }
}

export async function consumeVSLRateLimit({
  identity,
  limit,
  purpose,
  req,
  windowMinutes,
}: {
  identity: string
  limit: number
  purpose: RateLimitPurpose
  req: PayloadRequest
  windowMinutes: number
}): Promise<boolean> {
  const requestIP = getRequestIP(req)
  const normalizedIdentity = identity.trim().toLowerCase()
  const keyHash = hashVSLAccessToken(
    identity === '*' ? `${purpose}:ip:${requestIP}` : `${purpose}:identity:${normalizedIdentity}`,
  )
  const now = Date.now()
  const windowMilliseconds = windowMinutes * 60 * 1000
  const matches = await req.payload.find({
    collection: 'school-portal-attempts',
    limit: 1,
    overrideAccess: true,
    where: { keyHash: { equals: keyHash } },
  })
  const attempt = matches.docs[0]

  if (!attempt) {
    try {
      await req.payload.create({
        collection: 'school-portal-attempts',
        overrideAccess: true,
        data: {
          keyHash,
          purpose,
          windowStartedAt: new Date(now).toISOString(),
          attempts: 1,
        },
      })
      return true
    } catch {
      // A concurrent request may have created the same unique key. Fail closed for this attempt.
      return false
    }
  }

  const startedAt = new Date(attempt.windowStartedAt).getTime()
  if (!Number.isFinite(startedAt) || now - startedAt >= windowMilliseconds) {
    await req.payload.update({
      collection: 'school-portal-attempts',
      id: attempt.id,
      overrideAccess: true,
      data: { attempts: 1, windowStartedAt: new Date(now).toISOString() },
    })
    return true
  }

  if (attempt.attempts >= limit) return false

  await req.payload.update({
    collection: 'school-portal-attempts',
    id: attempt.id,
    overrideAccess: true,
    data: { attempts: attempt.attempts + 1 },
  })
  return true
}

export async function pruneVSLRateLimitAttempts(req: PayloadRequest): Promise<void> {
  try {
    await req.payload.delete({
      collection: 'school-portal-attempts',
      overrideAccess: true,
      where: {
        updatedAt: { less_than: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() },
      },
    })
  } catch (error) {
    req.payload.logger.warn({ err: error, msg: 'Expired VSL rate-limit records were not pruned.' })
  }
}

export function privateJSON(data: unknown, init?: ResponseInit): Response {
  return Response.json(data, {
    ...init,
    headers: { ...VSL_PRIVATE_HEADERS, ...init?.headers },
  })
}
