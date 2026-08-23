import { createHash, randomBytes } from 'node:crypto'

export const VSL_FAMILY_SESSION_COOKIE = 'vsl-family-session'
export const VSL_MAGIC_LINK_MINUTES = 20
export const VSL_SESSION_SECONDS = 60 * 60

export function hashVSLAccessToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function createVSLOpaqueToken(): string {
  return randomBytes(32).toString('base64url')
}

export function getCookieValue(cookieHeader: string | null, name: string): string | undefined {
  if (!cookieHeader) return undefined

  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=')
    if (separator === -1) continue
    if (part.slice(0, separator).trim() !== name) continue

    try {
      return decodeURIComponent(part.slice(separator + 1).trim())
    } catch {
      return undefined
    }
  }

  return undefined
}

export function createVSLSessionCookie(token: string): string {
  return [
    `${VSL_FAMILY_SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${VSL_SESSION_SECONDS}`,
    ...(process.env.NODE_ENV === 'production' ? ['Secure'] : []),
  ].join('; ')
}

export function clearVSLSessionCookie(): string {
  return [
    `${VSL_FAMILY_SESSION_COOKIE}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
    ...(process.env.NODE_ENV === 'production' ? ['Secure'] : []),
  ].join('; ')
}
