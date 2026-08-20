import type { AdminViewServerProps } from 'payload'

import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'

import { CalendarReportForm } from './CalendarReportForm'
import { CalendarReportImport } from './CalendarReportImport'
import './CalendarReports.css'
import { canUseCalendarTools } from '@/access/roles'

export function CalendarReports({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const user = initPageResult.req.user

  if (!user || !canUseCalendarTools(initPageResult.req)) {
    return (
      <Gutter>
        <div className="calendar-reports__unauthorized">
          <h1>Calendar Manager access required</h1>
          <p>Your account does not have permission to prepare or import Calendar Reports.</p>
        </div>
      </Gutter>
    )
  }

  return (
    <DefaultTemplate
      i18n={initPageResult.req.i18n}
      locale={initPageResult.locale}
      params={params}
      payload={initPageResult.req.payload}
      permissions={initPageResult.permissions}
      searchParams={searchParams}
      user={user}
      visibleEntities={initPageResult.visibleEntities}
    >
      <Gutter className="calendar-reports">
        <header className="calendar-reports__header">
          <p className="calendar-reports__eyebrow">LITURGY &amp; CALENDAR</p>
          <h1>Calendar Reports</h1>
          <p>
            Prepare a pastoral overview of celebrations, our parish song sets, liturgical resources,
            and parish activities for any reporting period.
          </p>
        </header>

        <CalendarReportForm />
        <CalendarReportImport />
      </Gutter>
    </DefaultTemplate>
  )
}
