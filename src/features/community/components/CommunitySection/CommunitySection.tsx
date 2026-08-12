import { SiteContainer } from '@/shared/components'

import type { CommunitySectionData } from '../../types'
import { CommunityTruth } from '../CommunityTruth'
import { FeaturedCommunityStory } from '../FeaturedCommunityStory'
import { FindYourPlaceCTA } from '../FindYourPlaceCTA'
import { MinistryInvitation } from '../MinistryInvitation'

export type CommunitySectionProps = {
  data?: CommunitySectionData
}

export const defaultCommunityData: CommunitySectionData = {
  truth: 'The Church is not built by walls, but by the people who gather within them.',

  truthCaption:
    'Every prayer offered, every song lifted, every child guided, and every hand extended in service helps our parish become the living Body of Christ.',

  featuredStory: {
    eyebrow: 'Life Together',
    title: 'Every Sunday, we become the Church together.',
    description:
      'A choir member lifts a song. A catechist guides a child. A volunteer prepares a meal. A family welcomes someone new. These quiet acts of faith make parish life possible—and every person has a gift to share.',
    href: '/ministries',
    ctaLabel: 'Discover Our Community',
    image: null,
  },

  ministries: [
    {
      id: 'music',
      eyebrow: 'Pray Through Music',
      title: 'Lift your voice in worship.',
      description:
        'Help lead our parish in prayer through sacred music, choir, and liturgical service.',
      href: '/ministries/music',
      ctaLabel: 'Explore Music Ministry',
      image: null,
    },
    {
      id: 'faith-formation',
      eyebrow: 'Share the Faith',
      title: 'Walk with the next generation.',
      description:
        'Accompany children and families as they discover Christ and grow within the Church.',
      href: '/ministries/faith-formation',
      ctaLabel: 'Explore Faith Formation',
      image: null,
    },
    {
      id: 'service',
      eyebrow: 'Love in Action',
      title: 'Serve our neighbors with joy.',
      description:
        'Turn compassion into action through hospitality, outreach, parish events, and community care.',
      href: '/ministries/service',
      ctaLabel: 'Explore Service',
      image: null,
    },
  ],

  closingHeading: 'There is a place waiting for you.',
  closingDescription:
    'Whether you are ready to pray, sing, teach, serve, or simply meet new friends, your presence can strengthen our parish family.',
  closingHref: '/ministries',
  closingCTALabel: 'Find Your Place',
}

export function CommunitySection({ data = defaultCommunityData }: CommunitySectionProps) {
  return (
    <section
      aria-labelledby="community-heading"
      className="relative overflow-hidden bg-background/92 pb-24 backdrop-blur-[2px] sm:pb-28 lg:pb-36"
      data-scene="belonging"
      data-community-section
    >
      <h2 id="community-heading" className="sr-only">
        Community in Action
      </h2>

      <CommunityTruth caption={data.truthCaption}>{data.truth}</CommunityTruth>

      <SiteContainer>
        <FeaturedCommunityStory story={data.featuredStory} />

        {data.ministries.length > 0 ? (
          <div className="mt-10 grid gap-6 md:grid-cols-3 lg:mt-14 lg:gap-8">
            {data.ministries.slice(0, 3).map((ministry) => (
              <MinistryInvitation key={ministry.id} ministry={ministry} />
            ))}
          </div>
        ) : null}

        <FindYourPlaceCTA
          className="mt-16 sm:mt-20 lg:mt-24"
          heading={data.closingHeading}
          description={data.closingDescription}
          href={data.closingHref}
          ctaLabel={data.closingCTALabel}
        />
      </SiteContainer>
    </section>
  )
}
