import { getCachedGlobal } from '@/utilities/getGlobals'

import { safeLoad } from '@/lib/safe-loader'

import { mapHomepageCommunity } from '../../lib/mapHomepageCommunity'
import { CommunitySection } from './CommunitySection'

export async function CommunitySectionLoader() {
  const homepage = await safeLoad(async () => {
    return getCachedGlobal('homepage', 1)()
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
