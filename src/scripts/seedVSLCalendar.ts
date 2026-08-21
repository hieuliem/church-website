import 'dotenv/config'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { up as seedVSLCalendar } from '@/migrations/20260821_190000_vsl_school_calendar'

async function main() {
  const payload = await getPayload({ config: configPromise })

  await seedVSLCalendar({ payload } as never)

  const result = await payload.find({
    collection: 'parish-events',
    depth: 0,
    limit: 500,
    overrideAccess: true,
    pagination: false,
    where: {
      calendarGroups: {
        contains: 'vsl',
      },
    },
  })

  payload.logger.info(`VSL school calendar ready with ${result.docs.length} events.`)
}

await main()
process.exit(0)
