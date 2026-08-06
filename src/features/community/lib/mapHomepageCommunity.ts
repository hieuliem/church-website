import type { Homepage, Media } from '@/payload-types'

import type { CommunityImage, CommunitySectionData } from '../types'

function mapImage(value: unknown): CommunityImage | null {
  if (!value || typeof value !== 'object' || !('url' in value)) {
    return null
  }

  const media = value as Media

  if (!media.url) {
    return null
  }

  return {
    url: media.url,
    alt: media.alt || '',
  }
}

export function mapHomepageCommunity(
  community: Homepage['community'],
): CommunitySectionData | null {
  if (
    !community ||
    community.enabled === false ||
    !community.truth ||
    !community.truthCaption ||
    !community.featuredStory?.title ||
    !community.featuredStory.description ||
    !community.featuredStory.href ||
    !community.featuredStory.ctaLabel ||
    !community.closing?.heading ||
    !community.closing.description ||
    !community.closing.href ||
    !community.closing.ctaLabel
  ) {
    return null
  }

  return {
    truth: community.truth,
    truthCaption: community.truthCaption,

    featuredStory: {
      eyebrow: community.featuredStory.eyebrow || 'Life Together',
      title: community.featuredStory.title,
      description: community.featuredStory.description,
      href: community.featuredStory.href,
      ctaLabel: community.featuredStory.ctaLabel,
      image: mapImage(community.featuredStory.image),
    },

    ministries: (community.ministries ?? [])
      .filter(
        (
          ministry,
        ): ministry is typeof ministry & {
          key: string
          eyebrow: string
          title: string
          description: string
          href: string
          ctaLabel: string
        } =>
          Boolean(
            ministry.key &&
            ministry.eyebrow &&
            ministry.title &&
            ministry.description &&
            ministry.href &&
            ministry.ctaLabel,
          ),
      )
      .slice(0, 3)
      .map((ministry) => ({
        id: ministry.key,
        eyebrow: ministry.eyebrow,
        title: ministry.title,
        description: ministry.description,
        href: ministry.href,
        ctaLabel: ministry.ctaLabel,
        image: mapImage(ministry.image),
      })),

    closingHeading: community.closing.heading,
    closingDescription: community.closing.description,
    closingHref: community.closing.href,
    closingCTALabel: community.closing.ctaLabel,
  }
}
