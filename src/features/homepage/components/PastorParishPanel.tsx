import type { Homepage } from '@/payload-types'
import type { FolderBulletin } from '@/features/bulletins'
import { ParishInformationTabs } from '@/features/parish-information'
import { filterActiveAnnouncements } from '@/features/parish-information/lib/filterActiveAnnouncements'
import { isDeathNoticeActive } from '@/features/parish-information/lib/isDeathNoticeActive'
import { PastorWelcomeCard } from '@/features/pastor'
import { VaticanNewsSection } from '@/features/vatican-news'
import { SiteContainer } from '@/shared/components'
import { FormationCarousel } from './FormationCarousel'
import { resolveFormationCarousel } from '../lib/resolveFormationCarousel'

type PastorWelcomeData = Homepage['pastorWelcome']
type ParishInformationData = Homepage['parishInformation']
type VaticanNewsData = Homepage['vaticanNews']
type FormationCarouselData = Homepage['formationCarousel']

type PastorParishPanelProps = {
  pastor?: PastorWelcomeData | null
  parishInformation?: ParishInformationData | null
  vaticanNews?: VaticanNewsData | null
  formationCarousel?: FormationCarouselData | null
  latestBulletin?: FolderBulletin | null
}

export async function PastorParishPanel({
  pastor,
  parishInformation,
  vaticanNews,
  formationCarousel,
  latestBulletin,
}: PastorParishPanelProps) {
  const pastorEnabled = pastor?.enabled !== false
  const parishInformationEnabled = parishInformation?.enabled !== false
  const resolvedFormationCarousel = await resolveFormationCarousel(formationCarousel)

  if (!pastorEnabled && !parishInformationEnabled) {
    return null
  }

  const hasPastor = pastorEnabled
  const hasParishInformation = parishInformationEnabled && Boolean(parishInformation)
  const visibleParishInformation = parishInformation
    ? {
      ...parishInformation,
      quickNews: parishInformation.quickNews
        ? {
          ...parishInformation.quickNews,
          items: filterActiveAnnouncements(parishInformation.quickNews.items),
        }
        : parishInformation.quickNews,
      deathNotice: isDeathNoticeActive(parishInformation.deathNotice)
        ? parishInformation.deathNotice
        : undefined,
    }
    : parishInformation

  return (
    <section
      aria-labelledby="pastor-parish-panel-heading"
      className="bg-muted/30 py-16 sm:py-20 lg:py-28"
    >
      <SiteContainer>
        <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-12">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {parishInformation?.eyebrow || 'Our Parish'}
          </p>

          <h2
            id="pastor-parish-panel-heading"
            className="mt-4 text-balance font-serif text-3xl font-semibold leading-tight text-foreground sm:text-4xl lg:text-5xl"
          >
            {parishInformation?.heading || 'Welcome, Worship and Parish Life'}
          </h2>

          <p className="mt-5 text-pretty text-lg leading-8 text-muted-foreground">
            {parishInformation?.description ||
              'Meet our pastor, find Mass times, read the weekly bulletin, and stay connected with parish news.'}
          </p>
        </div>

        <div
          className={[
            'grid items-stretch gap-8 lg:gap-10',
            hasPastor && hasParishInformation
              ? 'lg:grid-cols-[minmax(300px,0.82fr)_minmax(0,1.45fr)]'
              : 'mx-auto max-w-5xl',
          ].join(' ')}
        >
          {hasPastor && <PastorWelcomeCard data={pastor} />}

          {hasParishInformation && parishInformation && (
            <ParishInformationTabs
              data={visibleParishInformation!}
              latestBulletin={latestBulletin}
            />
          )}
        </div>

        <VaticanNewsSection data={vaticanNews} />

        <FormationCarousel data={resolvedFormationCarousel} />
      </SiteContainer>
    </section>
  )
}
