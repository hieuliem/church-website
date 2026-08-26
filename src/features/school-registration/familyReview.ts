import type { VSLFamilyRegistrationType } from './familyIdentity'

export type VSLFamilyStatus = 'active' | 'inactive' | 'pending-review'

type VSLFamilyClaim = {
  emailVerifiedAt?: string | null
  familyRegistrationType?: VSLFamilyRegistrationType | null
  parishFamilyID?: string | null
  status: VSLFamilyStatus
  verifiedParentEmail?: string | null
}

type VSLFamilyIdentity = {
  familyRegistrationType?: VSLFamilyRegistrationType | null
  parishFamilyID?: string | null
  schoolFamilyID?: string | null
  status: VSLFamilyStatus
  verifiedParentEmail?: string | null
}

function normalizeFamilyID(value: string | null | undefined): string {
  return value?.trim().toUpperCase() || ''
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
  registration: {
    familyRegistrationType: VSLFamilyRegistrationType
    parishFamilyID?: string | null
  },
  email: string,
): boolean {
  const normalizedEmail = normalizeEmail(email)
  if (!normalizedEmail) return false

  const familyType = family.familyRegistrationType || 'parish'
  if (familyType !== registration.familyRegistrationType) return false
  if (
    familyType === 'parish' &&
    normalizeFamilyID(family.parishFamilyID) !== normalizeFamilyID(registration.parishFamilyID)
  )
    return false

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
  previousFamily: VSLFamilyIdentity,
  nextFamily: VSLFamilyIdentity,
): boolean {
  const previousRegistrationType = previousFamily.familyRegistrationType ?? 'parish'

  const nextRegistrationType = nextFamily.familyRegistrationType ?? 'parish'

  return (
    (previousFamily.status === 'active' && nextFamily.status !== 'active') ||
    previousRegistrationType !== nextRegistrationType ||
    normalizeFamilyID(previousFamily.parishFamilyID) !==
      normalizeFamilyID(nextFamily.parishFamilyID) ||
    normalizeFamilyID(previousFamily.schoolFamilyID) !==
      normalizeFamilyID(nextFamily.schoolFamilyID) ||
    normalizeEmail(previousFamily.verifiedParentEmail) !==
      normalizeEmail(nextFamily.verifiedParentEmail)
  )
}
