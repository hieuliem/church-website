import configPromise from '@payload-config'
import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'

import {
  isAuthorizedCronRequest,
  runKPVReadingsSync,
} from '@/collections/LiturgicalDays/endpoints/syncKPVReadings'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function GET(request: NextRequest): Promise<Response> {
  const secret = process.env.CRON_SECRET
  if (!secret) {
    return Response.json({ message: 'CRON_SECRET is not configured.' }, { status: 503 })
  }

  if (!isAuthorizedCronRequest(request.headers.get('authorization'), secret)) {
    return Response.json({ message: 'Unauthorized.' }, { status: 401 })
  }

  const payload = await getPayload({ config: configPromise })

  try {
    const result = await runKPVReadingsSync(payload)
    payload.logger.info({
      daysCreated: result.daysCreated,
      failures: result.failures.length,
      from: result.from,
      msg: 'Scheduled weekly KPV reading sync completed.',
      referencesCreated: result.referencesCreated,
      referencesUpdated: result.referencesUpdated,
      to: result.to,
    })
    return Response.json(result)
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Scheduled weekly KPV reading sync failed.' })
    return Response.json(
      { message: error instanceof Error ? error.message : 'KPV sync failed.' },
      { status: 502 },
    )
  }
}
