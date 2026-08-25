import type { Endpoint, PayloadRequest } from 'payload'

import { canUseSchoolDataTools, canUseSchoolRosters, hasRole } from '@/access/roles'
import {
  applyVSLWorkbookImport,
  createVSLWorkbook,
  fingerprintVSLWorkbook,
  previewVSLWorkbookImport,
  type VSLExportScope,
  type VSLImportPreview,
} from '@/features/school-registration/dataExchange'
import { VSL_SCHOOL_YEAR } from '@/features/school-registration/tuition'
import { getVSLTeacherClassIDs } from '@/features/school-registration/teacherAccess'

const MAX_WORKBOOK_SIZE = 8 * 1024 * 1024
const scopes = new Set<VSLExportScope>(['data-exchange', 'emergency-roster', 'minimal-roster'])

async function recordAudit(
  req: PayloadRequest,
  values: {
    action: 'export' | 'import-apply' | 'import-preview'
    fingerprint?: string
    recordsAffected: number
    schoolYear: string
    scope: VSLExportScope
    summary: string
  },
) {
  if (!req.user?.id) throw new Error('An authenticated school account is required.')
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

export const vslSchoolExportEndpoint: Endpoint = {
  path: '/vsl-school-export',
  method: 'get',
  handler: async (req) => {
    if (!canUseSchoolRosters(req))
      return Response.json({ message: 'School roster access required.' }, { status: 403 })
    const schoolYear = req.searchParams.get('schoolYear')?.trim() || VSL_SCHOOL_YEAR
    const scope = req.searchParams.get('scope') as VSLExportScope
    const classID = req.searchParams.get('classID')?.trim() || undefined
    if (!/^20\d{2}[-–]20\d{2}$/.test(schoolYear) || !scopes.has(scope))
      return Response.json(
        { message: 'Choose a valid school year and export type.' },
        { status: 400 },
      )
    try {
      if (classID && !/^\d+$/.test(classID)) {
        return Response.json({ message: 'Choose a valid class.' }, { status: 400 })
      }
      if (hasRole(req.user, ['school-teacher'])) {
        if (scope !== 'minimal-roster' || !classID) {
          return Response.json(
            { message: 'School Teachers may export only an assigned minimal class roster.' },
            { status: 403 },
          )
        }
        const assigned = await getVSLTeacherClassIDs(req, schoolYear)
        if (!assigned.includes(classID)) {
          return Response.json(
            { message: 'This class is not assigned to your School Staff profile.' },
            { status: 403 },
          )
        }
      } else if (!canUseSchoolDataTools(req)) {
        return Response.json({ message: 'School Manager access required.' }, { status: 403 })
      }
      const workbook = await createVSLWorkbook(req, schoolYear, scope, classID)
      await recordAudit(req, {
        action: 'export',
        fingerprint: fingerprintVSLWorkbook(workbook),
        recordsAffected: workbook.recordCount,
        schoolYear,
        scope,
        summary: `${scope}${classID ? ` for class ${classID}` : ''} workbook exported.`,
      })
      const filename = `vsl-${scope}${classID ? `-class-${classID}` : ''}-${schoolYear.replace('–', '-')}.xlsx`
      return new Response(new Uint8Array(workbook), {
        headers: {
          'Cache-Control': 'private, no-store, max-age=0',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'X-Content-Type-Options': 'nosniff',
        },
      })
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'VSL school export failed.' })
      return Response.json(
        {
          message:
            error instanceof Error ? error.message : 'The school workbook could not be prepared.',
        },
        { status: 400 },
      )
    }
  },
}

export const vslSchoolImportEndpoint: Endpoint = {
  path: '/vsl-school-import',
  method: 'post',
  handler: async (req) => {
    if (!canUseSchoolDataTools(req))
      return Response.json({ message: 'School Manager access required.' }, { status: 403 })
    try {
      if (!req.formData) throw new Error('Invalid workbook upload.')
      const form = await req.formData()
      const file = form.get('workbook')
      const action = form.get('action') === 'apply' ? 'apply' : 'preview'
      if (!(file instanceof File) || !file.name.toLowerCase().endsWith('.xlsx'))
        throw new Error('Choose a VSL .xlsx workbook.')
      if (file.size > MAX_WORKBOOK_SIZE) throw new Error('The workbook must be 8 MB or smaller.')
      const input = Buffer.from(await file.arrayBuffer())
      const fingerprint = fingerprintVSLWorkbook(input)
      const result =
        action === 'apply'
          ? await applyVSLWorkbookImport(req, input, async (appliedResult) => {
              await recordAudit(req, {
                action: 'import-apply',
                fingerprint,
                recordsAffected: appliedResult.applied.updated,
                schoolYear: appliedResult.workbook.schoolYear,
                scope: 'data-exchange',
                summary: `${appliedResult.applied.updated} records updated.`,
              })
            })
          : await previewVSLWorkbookImport(req, input)
      if (action === 'preview') {
        const preview = result as VSLImportPreview
        await recordAudit(req, {
          action: 'import-preview',
          fingerprint,
          recordsAffected: preview.summary.update,
          schoolYear: preview.workbook.schoolYear,
          scope: 'data-exchange',
          summary: `${preview.summary.update} updates and ${preview.summary.error} errors previewed.`,
        })
      }
      return Response.json(result, { headers: { 'Cache-Control': 'private, no-store' } })
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'VSL school import failed.' })
      return Response.json(
        {
          message:
            error instanceof Error ? error.message : 'The school workbook could not be imported.',
        },
        { status: 400 },
      )
    }
  },
}
