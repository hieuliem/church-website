import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { safeLoad } from '@/lib/safe-loader'

import { mapHomepageVisit } from '../../lib/mapHomepageVisit'
import { VisitSection } from './VisitSection'

export async function VisitSectionLoader() {
  const homepage = await safeLoad(async () => {
    const payload = await getPayload({
      config: configPromise,
    })

    return payload.findGlobal({
      slug: 'homepage',
      depth: 1,
    })
  }, 'VisitSectionLoader')

  if (!homepage) {
    return null
  }

  const visit = mapHomepageVisit(homepage.visit, homepage.parishInformation?.massSchedule)

  if (!visit) {
    return null
  }

  return <VisitSection data={visit} />
}
