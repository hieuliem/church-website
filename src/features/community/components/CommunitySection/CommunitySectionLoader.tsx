import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { safeLoad } from '@/lib/safe-loader'

import { mapHomepageCommunity } from '../../lib/mapHomepageCommunity'
import { CommunitySection } from './CommunitySection'

export async function CommunitySectionLoader() {
  const homepage = await safeLoad(async () => {
    const payload = await getPayload({
      config: configPromise,
    })

    return payload.findGlobal({
      slug: 'homepage',
      depth: 1,
    })
  }, 'CommunitySectionLoader')

  if (!homepage) {
    return null
  }

  const community = mapHomepageCommunity(homepage.community)

  if (!community) {
    return null
  }

  return <CommunitySection data={community} />
}
