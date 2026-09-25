import { getCachedGlobal } from '@/utilities/getGlobals'

import { HomepageHero } from './HomepageHero'
import { safeLoad } from '@/lib/safe-loader'

export async function HomepageHeroSection() {
  const homepage = await safeLoad(async () => {
    return getCachedGlobal('homepage', 1)()
  }, 'HomepageHero')

  return <HomepageHero hero={homepage?.hero} />
}
