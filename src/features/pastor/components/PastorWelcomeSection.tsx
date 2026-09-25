import { getCachedGlobal } from '@/utilities/getGlobals'

import { PastorWelcome } from './PastorWelcome'
import { safeLoad } from '@/lib/safe-loader'

export async function PastorWelcomeSection() {
  const homepage = await safeLoad(async () => {
    return getCachedGlobal('homepage', 1)()
  }, 'PastorWelcome')

  return <PastorWelcome data={homepage?.pastorWelcome} />
}
