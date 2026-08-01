import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { safeLoad } from '@/lib/safe-loader'
import { ParishInformationTabs } from '@/features/parish-information'
import { PastorWelcomeCard } from '@/features/pastor'
import { SiteContainer } from '@/shared/components'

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

  const pastor = homepage.pastorWelcome
  const parishInformation = homepage.parishInformation

  const pastorEnabled = pastor?.enabled !== false
  const parishInformationEnabled = parishInformation?.enabled !== false

  if (!pastorEnabled && !parishInformationEnabled) {
    return null
  }

  return (
    <section
      aria-labelledby="homepage-parish-panel-heading"
      className="bg-muted/30 py-16 sm:py-20 lg:py-28"
    >
      <SiteContainer>
        <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-12">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {parishInformation?.eyebrow || 'Our Parish'}
          </p>

          <h2
            id="homepage-parish-panel-heading"
            className="mt-4 text-balance font-serif text-3xl font-semibold leading-tight text-foreground sm:text-4xl lg:text-5xl"
          >
            {parishInformation?.heading || 'Welcome, Worship and Parish Life'}
          </h2>

          <p className="mt-5 text-pretty text-lg leading-8 text-muted-foreground">
            {parishInformation?.description ||
              'Meet our pastor, find Mass times, read the weekly bulletin, and stay connected with parish news.'}
          </p>
        </div>

        <div className="grid items-stretch gap-8 lg:grid-cols-[minmax(300px,0.82fr)_minmax(0,1.45fr)] lg:gap-10">
          {pastorEnabled && <PastorWelcomeCard data={pastor} />}

          {parishInformationEnabled && parishInformation && (
            <ParishInformationTabs data={parishInformation} />
          )}
        </div>
      </SiteContainer>
    </section>
  )
}
