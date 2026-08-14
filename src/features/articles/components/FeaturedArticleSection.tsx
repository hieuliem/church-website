import type { Homepage } from '@/payload-types'
import { SiteContainer } from '@/shared/components'
import Link from 'next/link'

import { FeaturedArticle } from './FeaturedArticle'

type FeaturedArticleData = NonNullable<Homepage['featuredArticle']>

type FeaturedArticleSectionProps = {
  data?: FeaturedArticleData | null
}

export function FeaturedArticleSection({ data }: FeaturedArticleSectionProps) {
  if (!data || data.enabled === false || !data.article) {
    return null
  }

  const heading = data.heading || 'Faith, Community and Parish Life'

  const description =
    data.description ||
    'Stories, reflections, and parish life shared to strengthen our faith and connect our community.'

  return (
    <section
      aria-labelledby="featured-parish-article-heading"
      className="bg-background py-20 sm:py-24 lg:py-28"
    >
      <SiteContainer>
        <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-12">
          <h2
            id="featured-parish-article-heading"
            className="text-balance font-serif text-3xl font-semibold leading-tight text-foreground sm:text-4xl lg:text-5xl"
          >
            {heading}
          </h2>

          {description && (
            <p className="mt-5 text-pretty text-lg leading-8 text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        <FeaturedArticle data={data} />

        <div className="mt-10 text-center sm:mt-12">
          <Link
            href="/posts"
            className="group inline-flex min-h-11 items-center gap-3 font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
          >
            <span>View All Stories</span>
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
            >
              →
            </span>
          </Link>
        </div>
      </SiteContainer>
    </section>
  )
}
