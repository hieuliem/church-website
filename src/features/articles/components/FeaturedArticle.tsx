import Image from 'next/image'
import Link from 'next/link'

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

export function FeaturedArticle({ data }: FeaturedArticleProps) {
  const article = getArticle(data.article)

  if (!article) {
    return null
  }

  const image = article.heroImage || article.meta?.image
  const imageURL = getMediaURL(image)
  const imageAlt = getMediaAlt(image, article.title)

  const summary =
    data.customSummary ||
    article.meta?.description ||
    'Read the latest reflection and parish story from our community.'

  const publishedDate = formatPublicationDate(article.publishedAt)
  const buttonLabel = data.buttonLabel || 'Read Full Article'
  const articleURL = `/posts/${article.slug}`

  return (
    <article className="group overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm">
      <div className="grid lg:grid-cols-[minmax(0,1.12fr)_minmax(360px,0.88fr)]">
        <div className="relative min-h-[320px] overflow-hidden bg-muted sm:min-h-[440px] lg:min-h-[620px]">
          {imageURL ? (
            <Image
              src={imageURL}
              alt={imageAlt}
              fill
              sizes="(max-width: 1023px) 100vw, 58vw"
              className="object-cover transition duration-700 ease-out group-hover:scale-[1.025]"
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
            className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent"
          />
        </div>

        <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14 xl:p-16">
          {data.eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              {data.eyebrow}
            </p>
          )}

          <h3 className="mt-5 text-balance font-serif text-3xl font-semibold leading-[1.08] text-foreground sm:text-4xl lg:text-5xl">
            {article.title}
          </h3>

          {publishedDate && (
            <p className="mt-5 text-sm font-medium uppercase tracking-[0.12em] text-muted-foreground">
              {publishedDate}
            </p>
          )}

          <div aria-hidden="true" className="mt-7 h-px w-20 bg-accent" />

          <p className="mt-7 text-pretty text-lg leading-8 text-muted-foreground">{summary}</p>

          <div className="mt-9">
            <Link
              href={articleURL}
              className="inline-flex min-h-12 items-center justify-center gap-3 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {buttonLabel}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
