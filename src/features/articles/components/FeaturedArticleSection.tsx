import type { Homepage } from '@/payload-types'
import { SiteContainer } from '@/shared/components'

import { FeaturedArticle } from './FeaturedArticle'

type FeaturedArticleData = NonNullable<Homepage['featuredArticle']>

type FeaturedArticleSectionProps = {
  data?: FeaturedArticleData | null
}

export function FeaturedArticleSection({
  data,
}: FeaturedArticleSectionProps) {
  if (!data || data.enabled === false || !data.article) {
    return null
  }

  const heading =
    data.heading || 'Faith, Community and Parish Life'

  const description =
    data.description ||
    'Stories, reflections, and parish life shared to strengthen our faith and connect our community.'

  return (
    <section
      aria-labelledby="featured-parish-article-heading"
      className="bg-background py-16 sm:py-20 lg:py-28"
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
      </SiteContainer>
    </section>
  )
}
