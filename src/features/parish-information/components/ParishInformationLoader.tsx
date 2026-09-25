import { getCachedGlobal } from '@/utilities/getGlobals'

import { ParishInformationSection } from './ParishInformationSection'
import { safeLoad } from '@/lib/safe-loader'

export async function ParishInformationLoader() {
  const homepage = await safeLoad(async () => {
    return getCachedGlobal('homepage', 1)()
  }, 'ParishInformationSection')

  return <ParishInformationSection data={homepage?.pastorWelcome} />
}
