import type { Homepage } from '@/payload-types'
import { SiteContainer } from '@/shared/components'

import { ParishInformationTabs } from './ParishInformationTabs'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'

type ParishInformationData = NonNullable<Homepage['parishInformation']>

type ParishInformationSectionProps = {
  data?: ParishInformationData | null
}

export function ParishInformationSection({ data }: ParishInformationSectionProps) {
  if (!data || data.enabled === false) {
    return null
  }

  const description =
    data.description ||
    'Find our weekly Mass schedule, download the latest bulletin, and stay informed about parish announcements.'

  return (
    <section
      aria-labelledby="parish-information-heading"
      className="bg-muted/30 py-16 sm:py-20 lg:py-28"
    >
      <SiteContainer>
        <div className="mx-auto max-w-3xl text-center">
          <EditorialEyebrow>{data.eyebrow || 'Parish Information'}</EditorialEyebrow>

          <EditorialHeading className="mt-4 max-w-3xl" size="lg">
            {data.heading || 'Worship, Bulletin & Parish News'}
          </EditorialHeading>

          <SectionDivider className="mt-6" ornament />

          {description ? (
            <p className="mt-5 text-pretty text-lg leading-8 text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>

        <div className="mx-auto mt-10 max-w-5xl sm:mt-12">
          <ParishInformationTabs data={data} />
        </div>
      </SiteContainer>
    </section>
  )
}
