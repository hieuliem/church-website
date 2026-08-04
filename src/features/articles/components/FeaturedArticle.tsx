import Image from 'next/image'
import Link from 'next/link'
import { EditorialSignature } from '@/design-system'
import type { Homepage, Media, Post } from '@/payload-types'

type FeaturedArticleData = NonNullable<Homepage['featuredArticle']>
type PostMetaImage = NonNullable<Post['meta']>['image']

type FeaturedArticleProps = {
  data: FeaturedArticleData
}

function getArticle(article: FeaturedArticleData['article']): Post | null {
  if (!article || typeof article === 'string' || typeof article === 'number') {
    return null
  }

  return article as Post
}

function getMediaURL(media: Post['heroImage'] | PostMetaImage): string | null {
  if (!media || typeof media === 'string' || typeof media === 'number') {
    return null
  }

  return (media as Media).url ?? null
}

function getMediaAlt(media: Post['heroImage'] | PostMetaImage, fallback: string): string {
  if (media && typeof media !== 'string' && typeof media !== 'number') {
    return (media as Media).alt || fallback
  }

  return fallback
}

function formatPublicationDate(value?: string | null): string | null {
  if (!value) {
    return null
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

function extractText(value: unknown): string {
  if (typeof value === 'string') {
    return value
  }

  if (Array.isArray(value)) {
    return value.map(extractText).join(' ')
  }

  if (value && typeof value === 'object') {
    return Object.values(value).map(extractText).join(' ')
  }

  return ''
}

function estimateReadTime(content: Post['content']): number {
  const text = extractText(content).trim()

  if (!text) {
    return 1
  }

  const wordCount = text.split(/\s+/).filter(Boolean).length

  return Math.max(1, Math.ceil(wordCount / 200))
}

function getAuthorName(article: Post): string | null {
  const firstAuthor = article.populatedAuthors?.[0]

  return firstAuthor?.name ?? null
}

export function FeaturedArticle({ data }: FeaturedArticleProps) {
  const article = getArticle(data.article)

  if (!article || !article.slug) {
    return null
  }

  const image = article.heroImage || article.meta?.image
  const imageURL = getMediaURL(image)
  const imageAlt = getMediaAlt(image, article.title)

  const summary =
    data.customSummary ||
    article.meta?.description ||
    'Read the latest reflection and parish story from our community.'

  const publishedDate = formatPublicationDate(article.publishedAt ?? article.createdAt)

  const authorName = getAuthorName(article)
  const readTime = estimateReadTime(article.content)
  const buttonLabel = data.buttonLabel || 'Continue Reading'
  const articleURL = `/posts/${article.slug}`

  const metaItems = [publishedDate, `${readTime} min read`, authorName].filter(Boolean)

  return (
    <article className="group overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm">
      <div className="grid lg:grid-cols-[minmax(0,1.12fr)_minmax(360px,0.88fr)]">
        <figure className="relative flex min-h-[320px] flex-col overflow-hidden bg-muted sm:min-h-[440px] lg:min-h-[620px]">
          <div className="relative flex-1 overflow-hidden">
            {imageURL ? (
              <Image
                src={imageURL}
                alt={imageAlt}
                fill
                sizes="(max-width: 1023px) 100vw, 58vw"
                className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
              />
            ) : (
              <div className="flex h-full min-h-[320px] items-center justify-center bg-gradient-to-br from-primary/15 via-secondary to-accent/25 p-10 text-center sm:min-h-[440px] lg:min-h-[620px]">
                <p className="max-w-sm font-serif text-3xl font-semibold leading-tight text-primary">
                  Faith, Community and Parish Life
                </p>
              </div>
            )}

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"
            />

            <div
              aria-hidden="true"
              className="absolute left-6 top-6 h-20 w-1 rounded-full bg-accent shadow-sm sm:left-8 sm:top-8"
            />
          </div>

          <figcaption className="border-t border-border/70 bg-card px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Photo: Parish Media
          </figcaption>
        </figure>

        <div className="relative flex flex-col justify-center overflow-hidden p-7 sm:p-10 lg:p-14 xl:p-16">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-3 top-4 font-serif text-[10rem] leading-none text-primary/[0.035] lg:text-[13rem]"
          >
            “
          </span>

          <div className="relative">
            {data.eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">
                {data.eyebrow}
              </p>
            )}

            <h3 className="mt-6 max-w-[15ch] text-balance font-serif text-3xl font-semibold leading-[1.04] tracking-[-0.025em] text-foreground sm:text-4xl lg:text-5xl">
              {article.title}
            </h3>

            {metaItems.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                {metaItems.map((item, index) => (
                  <span key={item} className="flex items-center gap-3">
                    {index > 0 && (
                      <span aria-hidden="true" className="h-1 w-1 rounded-full bg-accent" />
                    )}

                    {item}
                  </span>
                ))}
              </div>
            )}

            <div aria-hidden="true" className="mt-8 flex items-center gap-3">
              <span className="h-px w-20 bg-accent" />
              <span className="h-1.5 w-1.5 rotate-45 bg-accent" />
            </div>

            <p className="mt-8 max-w-xl text-pretty text-lg leading-8 text-muted-foreground">
              {summary}
            </p>

            {data.pullQuote ? (
              <blockquote className="group/quote relative mt-12 max-w-xl">
                <EditorialSignature variant="reflection" />

                <div className="mt-8 text-center">
                  <div
                    aria-hidden="true"
                    className="font-serif text-7xl leading-none text-accent/30 transition-colors duration-500 group-hover/quote:text-accent/45"
                  >
                    ❝
                  </div>

                  <p className="mx-auto mt-4 max-w-lg text-pretty font-serif text-2xl italic leading-[1.45] text-foreground sm:text-3xl">
                    {data.pullQuote}
                  </p>
                </div>

                <div
                  aria-hidden="true"
                  className="mx-auto mt-8 h-px w-20 origin-center bg-accent transition-transform duration-500 group-hover/quote:scale-x-125"
                />
              </blockquote>
            ) : null}

            <div className="mt-10">
              <Link
                href={articleURL}
                className="group/link inline-flex min-h-12 items-center gap-4 font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
              >
                <span>{buttonLabel}</span>

                <span
                  aria-hidden="true"
                  className="relative flex w-14 items-center overflow-hidden"
                >
                  <span className="h-px w-full bg-current transition-transform duration-300 group-hover/link:translate-x-2" />

                  <span className="-ml-2 transition-transform duration-300 group-hover/link:translate-x-2">
                    →
                  </span>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
