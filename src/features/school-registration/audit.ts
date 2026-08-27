import type { PayloadRequest } from 'payload'

export const vslSchoolAuditActions = [
  'export',
  'import-preview',
  'import-apply',
  'assisted-registration-create',
  'assisted-registration-complete',
  'family-email-change',
  'portal-access-enabled',
  'portal-access-revoked',
] as const

export const vslSchoolAuditScopes = [
  'minimal-roster',
  'emergency-roster',
  'data-exchange',
  'family-registration',
  'family-portal',
] as const

export type VSLSchoolAuditAction = (typeof vslSchoolAuditActions)[number]
export type VSLSchoolAuditScope = (typeof vslSchoolAuditScopes)[number]

export async function recordVSLSchoolAudit(
  req: PayloadRequest,
  values: {
    action: VSLSchoolAuditAction
    fingerprint?: string
    recordsAffected: number
    schoolYear: string
    scope: VSLSchoolAuditScope
    summary: string
  },
): Promise<void> {
  if (!req.user?.id) {
    throw new Error('An authenticated school account is required.')
  }

  await req.payload.create({
    collection: 'school-data-audit-events',
    overrideAccess: true,
    req,
    data: {
      actor: req.user.id,
      action: values.action,
      scope: values.scope,
      schoolYear: values.schoolYear,
      recordsAffected: values.recordsAffected,
      workbookFingerprint: values.fingerprint,
      summary: values.summary,
    },
  })
}
