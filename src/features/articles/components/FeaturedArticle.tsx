import { PayloadImage as Image } from '@/components/Media/PayloadImage'
import Link from 'next/link'

import type { Homepage, Media, Post } from '@/payload-types'

import {
  ArticleMeta,
  EditorialEyebrow,
  EditorialHeading,
  PhotoCaption,
  ReflectionQuote,
  SectionDivider,
} from '@/design-system'
import { splitEditorialTitle } from '@/features/editorial/lib/splitEditorialTitle'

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

type FeaturedArticleImage = FeaturedArticleData['image'] | Post['heroImage'] | PostMetaImage

function getMediaURL(media: FeaturedArticleImage): string | null {
  if (!media || typeof media === 'string' || typeof media === 'number') {
    return null
  }

  const image = media as Media

  return (
    image.sizes?.large?.url ||
    image.sizes?.xlarge?.url ||
    image.sizes?.medium?.url ||
    image.sizes?.small?.url ||
    image.sizes?.thumbnail?.url ||
    image.url ||
    null
  )
}

function getMediaAlt(media: FeaturedArticleImage, fallback: string): string {
  if (media && typeof media !== 'string' && typeof media !== 'number') {
    return (media as Media).alt || fallback
  }

  return fallback
}

function extractRichTextText(value: unknown): string {
  if (Array.isArray(value)) {
    return value.map(extractRichTextText).filter(Boolean).join(' ')
  }

  if (!value || typeof value !== 'object') {
    return ''
  }

  const node = value as { text?: unknown }

  if (typeof node.text === 'string') {
    return node.text
  }

  return Object.values(node).map(extractRichTextText).filter(Boolean).join(' ')
}

function getMediaCaption(media: FeaturedArticleImage): string | null {
  if (!media || typeof media === 'string' || typeof media === 'number') {
    return null
  }

  const caption = (media as Media).editorialCaption?.trim()

  if (!caption) {
    return null
  }

  try {
    const text = extractRichTextText(JSON.parse(caption)).replace(/\s+/g, ' ').trim()

    return text || null
  } catch {
    return caption
  }
}

function getMediaCredit(media: FeaturedArticleImage): string | null {
  if (!media || typeof media === 'string' || typeof media === 'number') {
    return null
  }

  return (media as Media).credit ?? null
}

function getMediaLocation(media: FeaturedArticleImage): string | null {
  if (!media || typeof media === 'string' || typeof media === 'number') {
    return null
  }

  return (media as Media).location ?? null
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

  const image = data.image || article.heroImage || article.meta?.image
  const imageURL = getMediaURL(image)
  const imageAlt = getMediaAlt(image, article.title)
  const imageCaption = getMediaCaption(image)
  const imageCredit = getMediaCredit(image) || 'Parish Media'
  const imageLocation = getMediaLocation(image)

  const summary =
    data.customSummary ||
    article.meta?.description ||
    'Read the latest reflection and parish story from our community.'

  const publishedDate = formatPublicationDate(article.publishedAt ?? article.createdAt)

  const authorName = getAuthorName(article)
  const readTime = estimateReadTime(article.content)
  const buttonLabel = data.buttonLabel || 'Continue Reading'
  const articleURL = `/posts/${article.slug}`

  const { title, subtitle } = splitEditorialTitle(article.title)

  return (
    <article className="group overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm">
      <div className="grid lg:grid-cols-[minmax(0,1.12fr)_minmax(360px,0.88fr)]">
        <figure className="relative flex min-h-[320px] flex-col overflow-hidden bg-muted sm:min-h-[440px] lg:min-h-[620px]">
          <div className="relative flex-1 overflow-hidden">
            {imageURL ? (
              <Image
                resource={image}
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

          <PhotoCaption
            className="border-t border-border/70 bg-card px-6 py-3"
            credit={imageCredit}
            location={imageLocation}
            uppercase={!imageCaption}
          >
            {imageCaption}
          </PhotoCaption>
        </figure>

        <div className="relative flex flex-col justify-center overflow-hidden p-7 sm:p-10 lg:p-14 xl:p-16">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-3 top-4 font-serif text-[10rem] leading-none text-primary/[0.035] lg:text-[13rem]"
          >
            “
          </span>

          <div className="relative">
            {data.eyebrow ? <EditorialEyebrow>{data.eyebrow}</EditorialEyebrow> : null}

            <EditorialHeading as="h3" className="mt-4 max-w-[15ch]" size="lg">
              <p
                className="
      font-serif
      text-2xl
      leading-tight
      lg:text-3xl
    "
              >
                {title}
              </p>

              {subtitle && (
                <p
                  className="
        mt-2
        text-xs
        font-semibold
        uppercase
        tracking-[0.24em]
        text-muted-foreground
      "
                >
                  {subtitle}
                </p>
              )}
            </EditorialHeading>

            <ArticleMeta
              author={authorName ? `By ${authorName}` : null}
              className="mt-6"
              date={publishedDate}
              readingTime={`${readTime} min read`}
            />

            <SectionDivider className="mt-8" ornament />

            <p className="mt-8 max-w-xl text-pretty text-lg leading-8 text-muted-foreground">
              {summary}
            </p>

            {data.pullQuote ? (
              <ReflectionQuote className="mt-12">{data.pullQuote}</ReflectionQuote>
            ) : null}

            <div className="mt-10">
              <Link
                href={articleURL}
                className="group/link inline-flex min-h-12 items-center gap-4 font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
              >
                <span>{buttonLabel}</span>

                <span
                  aria-hidden="true"
                  className="relative h-px w-14 shrink-0 bg-current transition-transform duration-300 group-hover/link:translate-x-1 motion-reduce:transition-none"
                >
                  <span className="absolute right-0 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 border-r border-t border-current" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
