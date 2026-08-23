export type VSLFamilyStatus = 'active' | 'inactive' | 'pending-review'

type VSLFamilyClaim = {
  emailVerifiedAt?: string | null
  parishFamilyID: string
  status: VSLFamilyStatus
  verifiedParentEmail?: string | null
}

type VSLFamilyIdentity = {
  parishFamilyID: string
  status: VSLFamilyStatus
  verifiedParentEmail?: string | null
}

function normalizeFamilyID(value: string): string {
  return value.trim().toUpperCase()
}

function normalizeEmail(value: string | null | undefined): string {
  return value?.trim().toLowerCase() || ''
}

/**
 * A pending claim only becomes authoritative for its submitted email after that mailbox has
 * redeemed the verification link. Active and inactive families were already reviewed by staff,
 * including legacy records created before email verification was recorded separately.
 */
export function isSameVerifiedVSLFamilyClaim(
  family: VSLFamilyClaim,
  parishFamilyID: string,
  email: string,
): boolean {
  const normalizedEmail = normalizeEmail(email)
  if (
    !normalizedEmail ||
    normalizeFamilyID(family.parishFamilyID) !== normalizeFamilyID(parishFamilyID)
  ) {
    return false
  }

  const verifiedEmailMatches = normalizeEmail(family.verifiedParentEmail) === normalizedEmail
  if (!verifiedEmailMatches) return false

  return family.status !== 'pending-review' || Boolean(family.emailVerifiedAt)
}

export function getActiveVSLFamilyKey(
  status: VSLFamilyStatus | null | undefined,
  parishFamilyID: string | null | undefined,
): string | null {
  if (status !== 'active' || !parishFamilyID?.trim()) return null
  return normalizeFamilyID(parishFamilyID)
}

export function shouldStampVSLProfileVerification(
  previousStatus: VSLFamilyStatus | null | undefined,
  nextStatus: VSLFamilyStatus | null | undefined,
): boolean {
  return nextStatus === 'active' && previousStatus !== 'active'
}

export function shouldRevokeVSLFamilyAccess(
  previousFamily: VSLFamilyIdentity | null | undefined,
  nextFamily: VSLFamilyIdentity,
): boolean {
  if (!previousFamily) return false

  return (
    (previousFamily.status === 'active' && nextFamily.status !== 'active') ||
    normalizeFamilyID(previousFamily.parishFamilyID) !==
      normalizeFamilyID(nextFamily.parishFamilyID) ||
    normalizeEmail(previousFamily.verifiedParentEmail) !==
      normalizeEmail(nextFamily.verifiedParentEmail)
  )
}
