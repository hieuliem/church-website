import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import type { AdminViewServerProps } from 'payload'

import { canUseSchoolDataTools } from '@/access/roles'
import { SchoolDataExchangeClient } from './SchoolDataExchangeClient'
import './SchoolDataExchange.css'

export function SchoolDataExchange({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const user = initPageResult.req.user
  if (!user || !canUseSchoolDataTools(initPageResult.req))
    return (
      <Gutter>
        <div className="school-data__unauthorized">
          <h1>School Manager access required</h1>
          <p>Your account cannot export or import protected VSL school data.</p>
        </div>
      </Gutter>
    )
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
      <Gutter className="school-data">
        <header>
          <p className="school-data__eyebrow">VSL SCHOOL · PROTECTED DATA</p>
          <h1>School Data Exchange</h1>
          <p>
            Use the smallest report that fits the task. Full family data remains reserved for an
            intentional, previewed round trip.
          </p>
        </header>
        <SchoolDataExchangeClient />
      </Gutter>
    </DefaultTemplate>
  )
}
