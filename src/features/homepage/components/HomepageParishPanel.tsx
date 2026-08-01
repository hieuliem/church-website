import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { safeLoad } from '@/lib/safe-loader'
import { ParishInformationSection } from '@/features/parish-information'
import { PastorWelcome } from '@/features/pastor/components/PastorWelcome'

export async function HomepageParishPanel() {
  const homepage = await safeLoad(async () => {
    const payload = await getPayload({
      config: configPromise,
    })

    return payload.findGlobal({
      slug: 'homepage',
      depth: 1,
    })
  }, 'HomepageParishPanel')

  if (!homepage) {
    return null
  }

  return (
    <>
      <PastorWelcome data={homepage.pastorWelcome} />
      <ParishInformationSection data={homepage.parishInformation} />
    </>
  )
}
