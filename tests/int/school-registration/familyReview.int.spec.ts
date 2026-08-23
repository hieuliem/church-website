import { describe, expect, it } from 'vitest'

import {
  getActiveVSLFamilyKey,
  isSameVerifiedVSLFamilyClaim,
  shouldRevokeVSLFamilyAccess,
  shouldStampVSLProfileVerification,
} from '@/features/school-registration/familyReview'

describe('VSL family claim review', () => {
  const pendingFamily = {
    emailVerifiedAt: '2026-08-22T20:00:00.000Z',
    fatherEmail: 'father@example.com',
    motherEmail: 'mother@example.com',
    parishFamilyID: 'CN-1204',
    status: 'pending-review' as const,
    verifiedParentEmail: 'father@example.com',
  }

  it('recognizes the same normalized Family ID and verified parent email', () => {
    expect(isSameVerifiedVSLFamilyClaim(pendingFamily, ' cn-1204 ', ' FATHER@EXAMPLE.COM ')).toBe(
      true,
    )
  })

  it('allows a competing email claim to remain separate for staff review', () => {
    expect(isSameVerifiedVSLFamilyClaim(pendingFamily, 'CN-1204', 'other@example.com')).toBe(false)
  })

  it('does not treat an unverified pending submission as an established claim', () => {
    expect(
      isSameVerifiedVSLFamilyClaim(
        { ...pendingFamily, emailVerifiedAt: null },
        'CN-1204',
        'father@example.com',
      ),
    ).toBe(false)
  })

  it('does not treat a second unconfirmed parent address as verified', () => {
    expect(isSameVerifiedVSLFamilyClaim(pendingFamily, 'CN-1204', 'mother@example.com')).toBe(false)
  })

  it('uses the exact verified parent address for approved returning access', () => {
    const activeFamily = { ...pendingFamily, emailVerifiedAt: null, status: 'active' as const }

    expect(isSameVerifiedVSLFamilyClaim(activeFamily, 'CN-1204', 'father@example.com')).toBe(true)
    expect(isSameVerifiedVSLFamilyClaim(activeFamily, 'CN-1204', 'mother@example.com')).toBe(false)
  })

  it('recognizes a staff-reviewed legacy family even without an email timestamp', () => {
    expect(
      isSameVerifiedVSLFamilyClaim(
        { ...pendingFamily, emailVerifiedAt: null, status: 'active' },
        'CN-1204',
        'father@example.com',
      ),
    ).toBe(true)
  })

  it('stamps school approval only when a family transitions into active status', () => {
    expect(shouldStampVSLProfileVerification('pending-review', 'active')).toBe(true)
    expect(shouldStampVSLProfileVerification('inactive', 'active')).toBe(true)
    expect(shouldStampVSLProfileVerification('active', 'active')).toBe(false)
    expect(shouldStampVSLProfileVerification(null, 'pending-review')).toBe(false)
  })

  it('derives a normalized uniqueness key only for active families', () => {
    expect(getActiveVSLFamilyKey('active', ' cn-1204 ')).toBe('CN-1204')
    expect(getActiveVSLFamilyKey('pending-review', 'CN-1204')).toBeNull()
    expect(getActiveVSLFamilyKey('inactive', 'CN-1204')).toBeNull()
  })

  it('revokes access when an active identity is disabled or changed', () => {
    const activeFamily = {
      parishFamilyID: 'CN-1204',
      status: 'active' as const,
      verifiedParentEmail: 'father@example.com',
    }

    expect(shouldRevokeVSLFamilyAccess(activeFamily, { ...activeFamily, status: 'inactive' })).toBe(
      true,
    )
    expect(
      shouldRevokeVSLFamilyAccess(activeFamily, {
        ...activeFamily,
        verifiedParentEmail: 'mother@example.com',
      }),
    ).toBe(true)
    expect(
      shouldRevokeVSLFamilyAccess(activeFamily, {
        ...activeFamily,
        parishFamilyID: 'CN-9999',
      }),
    ).toBe(true)
    expect(shouldRevokeVSLFamilyAccess(activeFamily, { ...activeFamily })).toBe(false)
  })
})
