import type { Homepage } from '@/payload-types'

import { getVaticanNewsFeed } from '../server'
import { VaticanNewsTabs } from './VaticanNewsTabs'

type VaticanNewsSectionProps = {
  data?: Homepage['vaticanNews'] | null
}

export async function VaticanNewsSection({ data }: VaticanNewsSectionProps) {
  if (data?.enabled === false) {
    return null
  }

  const feed = await getVaticanNewsFeed(data)

  if (!feed) {
    return null
  }

  const hasContent =
    Boolean(feed.featured) ||
    Boolean(feed.live.primary) ||
    feed.collaborations.length > 0 ||
    feed.videos.length > 0 ||
    feed.shorts.length > 0

  if (!hasContent) {
    return null
  }

  return (
    <VaticanNewsTabs
      copy={{
        eyebrow: data?.eyebrow ?? undefined,
        heading: data?.heading ?? undefined,
        description: data?.description ?? undefined,
        featuredTabLabel: data?.featuredTabLabel ?? undefined,
      }}
      feed={feed}
    />
  )
}
