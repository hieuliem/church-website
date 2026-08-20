import type { Endpoint } from 'payload'

import {
  applyCalendarWorkbookImport,
  previewCalendarWorkbookImport,
} from '@/features/calendar/reporting/calendarWorkbookImport'
import { canUseCalendarTools } from '@/access/roles'

const MAX_WORKBOOK_SIZE = 8 * 1024 * 1024

export const calendarReportImportEndpoint: Endpoint = {
  path: '/calendar-report-import',
  method: 'post',
  handler: async (req) => {
    if (!canUseCalendarTools(req)) {
      return Response.json({ message: 'Calendar Manager access required.' }, { status: 403 })
    }

    try {
      if (!req.formData) {
        return Response.json({ message: 'Invalid workbook upload.' }, { status: 400 })
      }
      const form = await req.formData()
      const file = form.get('workbook')
      const action = form.get('action') === 'apply' ? 'apply' : 'preview'

      if (!(file instanceof File) || !file.name.toLowerCase().endsWith('.xlsx')) {
        return Response.json({ message: 'Choose a CHỨNG NHÂN .xlsx workbook.' }, { status: 400 })
      }
      if (file.size > MAX_WORKBOOK_SIZE) {
        return Response.json({ message: 'The workbook must be 8 MB or smaller.' }, { status: 400 })
      }

      const input = Buffer.from(await file.arrayBuffer())
      const result =
        action === 'apply'
          ? await applyCalendarWorkbookImport(req.payload, input)
          : await previewCalendarWorkbookImport(req.payload, input)

      return Response.json(result, {
        headers: { 'Cache-Control': 'private, no-store' },
      })
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'Calendar workbook import failed.' })
      return Response.json(
        {
          message:
            error instanceof Error ? error.message : 'The calendar workbook could not be imported.',
        },
        { status: 400 },
      )
    }
  },
}
