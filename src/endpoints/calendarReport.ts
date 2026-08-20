import type { Endpoint } from 'payload'

import { createCalendarPDF } from '@/features/calendar/reporting/createCalendarPDF'
import { createCalendarWorkbook } from '@/features/calendar/reporting/createCalendarWorkbook'
import { loadCalendarReport } from '@/features/calendar/reporting/loadCalendarReport'
import { canUseCalendarTools } from '@/access/roles'

type ReportFormat = 'pdf' | 'xlsx'

function isDateKey(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T12:00:00.000Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

function getRangeDays(from: string, to: string): number {
  return Math.round(
    (new Date(`${to}T12:00:00.000Z`).getTime() - new Date(`${from}T12:00:00.000Z`).getTime()) /
      86_400_000,
  )
}

export const calendarReportEndpoint: Endpoint = {
  path: '/calendar-report',
  method: 'get',
  handler: async (req) => {
    if (!canUseCalendarTools(req)) {
      return Response.json({ message: 'Calendar Manager access required.' }, { status: 403 })
    }

    const url = new URL(req.url ?? 'http://payload.local/api/calendar-report')
    const from = url.searchParams.get('from')
    const to = url.searchParams.get('to')
    const format: ReportFormat = url.searchParams.get('format') === 'pdf' ? 'pdf' : 'xlsx'

    if (!isDateKey(from) || !isDateKey(to)) {
      return Response.json(
        { message: 'Choose a valid report start and end date.' },
        { status: 400 },
      )
    }

    const rangeDays = getRangeDays(from, to)
    if (rangeDays < 0) {
      return Response.json(
        { message: 'The report end date must follow its start date.' },
        { status: 400 },
      )
    }
    if (rangeDays > 1_096) {
      return Response.json(
        { message: 'Choose a reporting period of three years or less.' },
        { status: 400 },
      )
    }

    const includeDrafts = url.searchParams.get('includeDrafts') === 'true'

    try {
      const report = await loadCalendarReport(req.payload, { from, includeDrafts, to })
      const buffer =
        format === 'pdf' ? await createCalendarPDF(report) : await createCalendarWorkbook(report)
      const extension = format
      const filename = `chung-nhan-calendar-${from}-to-${to}.${extension}`

      return new Response(new Uint8Array(buffer), {
        headers: {
          'Cache-Control': 'private, no-store',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'Content-Type':
            format === 'pdf'
              ? 'application/pdf'
              : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'X-Content-Type-Options': 'nosniff',
        },
      })
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'Calendar report generation failed.' })
      return Response.json(
        {
          message: 'The calendar report could not be generated. Please try again.',
          ...(process.env.NODE_ENV === 'development' && error instanceof Error
            ? { detail: error.message }
            : {}),
        },
        { status: 500 },
      )
    }
  },
}
