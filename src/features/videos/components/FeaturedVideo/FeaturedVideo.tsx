import { ArrowUpRight, Play } from 'lucide-react'
import Image from 'next/image'

import { ArticleMeta, EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'

import type { LatestVideo } from '../../types'
import { formatVideoDate, formatVideoDuration } from '../../lib/formatVideoMeta'

export type FeaturedVideoProps = {
  video: LatestVideo
  eyebrow?: string
  className?: string
  tone?: 'default' | 'cinematic'
}

function getVideoDate(video: LatestVideo): string | null {
  return formatVideoDate(video.actualEndTime ?? video.actualStartTime ?? video.publishedAt)
}

function getVideoLabel(video: LatestVideo): string {
  return video.state === 'replay' ? 'Watch Replay' : 'Watch Video'
}

function getVideoTypeLabel(video: LatestVideo): string {
  return video.state === 'replay' ? 'Latest Homily' : 'Featured Video'
}

function getDescription(video: LatestVideo): string {
  return (
    video.description?.trim() ||
    'Continue the parish story through this latest reflection, homily, or community update.'
  )
}

export function FeaturedVideo({ video, eyebrow, className, tone = 'default' }: FeaturedVideoProps) {
  const isCinematic = tone === 'cinematic'
  const publishedDate = getVideoDate(video)
  const duration = formatVideoDuration(video.duration)

  const metaItems = [
    {
      key: 'type',
      label: video.state === 'replay' ? 'Replay' : 'Video',
    },
  ]

  return (
    <article
      className={[
        'group overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      data-featured-video
    >
      <div className="grid lg:grid-cols-[minmax(0,1.3fr)_minmax(340px,0.7fr)]">
        <a
          aria-label={`${getVideoLabel(video)}: ${video.title}`}
          className="relative block min-h-[300px] overflow-hidden bg-neutral-950 sm:min-h-[440px] lg:min-h-[620px]"
          href={video.watchURL}
          rel="noreferrer"
          target="_blank"
        >
          {video.thumbnailURL ? (
            <Image
              src={video.thumbnailURL}
              alt=""
              fill
              priority={false}
              sizes="(max-width: 1023px) 100vw, 65vw"
              className="object-cover transition-transform duration-700 ease-out motion-reduce:transition-none group-hover:scale-[1.035]"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/80 to-neutral-950" />
          )}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/20"
          />

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-black/25 via-transparent to-black/15"
          />

          <div className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full border border-white/45 bg-black/35 text-white shadow-2xl backdrop-blur-md transition duration-500 motion-reduce:transition-none group-hover:scale-105 group-hover:border-white/70 group-hover:bg-black/50 sm:h-24 sm:w-24">
              <Play
                aria-hidden="true"
                className="ml-1 h-8 w-8 fill-current sm:h-10 sm:w-10"
                strokeWidth={1.5}
              />
            </span>
          </div>

          <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-4 p-6 sm:p-8">
            <span className="rounded-full border border-white/25 bg-black/35 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-md">
              {video.state === 'replay' ? 'Replay' : 'Watch'}
            </span>

            {duration ? (
              <span className="rounded-full border border-white/25 bg-black/35 px-3 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-md">
                {duration}
              </span>
            ) : null}
          </div>
        </a>

        <div
          className={[
            'relative flex flex-col justify-center overflow-hidden p-7 sm:p-10 lg:p-12 xl:p-14',
            isCinematic ? 'bg-neutral-900 text-white' : '',
          ].join(' ')}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 top-2 font-serif text-[10rem] leading-none text-primary/[0.035] lg:text-[13rem]"
          >
            ▶
          </span>

          <div className="relative">
            <EditorialEyebrow tone={isCinematic ? 'inverse' : 'primary'}>
              {eyebrow || getVideoTypeLabel(video)}
            </EditorialEyebrow>

            <EditorialHeading
              as="h3"
              className="mt-5 max-w-[16ch]"
              size="lg"
              tone={isCinematic ? 'inverse' : 'default'}
            >
              {video.title}
            </EditorialHeading>

            <ArticleMeta
              className="mt-6"
              date={publishedDate}
              items={metaItems}
              readingTime={duration}
              tone={isCinematic ? 'inverse' : 'muted'}
            />

            <SectionDivider className="mt-8" ornament />

            <p
              className={[
                'mt-8 line-clamp-5 text-pretty text-base leading-7 sm:text-lg sm:leading-8',
                isCinematic ? 'text-white/65' : 'text-muted-foreground',
              ].join(' ')}
            >
              {getDescription(video)}
            </p>

            <a
              aria-label={`${getVideoLabel(video)}: ${video.title}`}
              className={[
                'mt-9 inline-flex w-fit items-center gap-2 border-b pb-1 text-sm font-semibold uppercase tracking-[0.13em] transition-colors duration-300 motion-reduce:transition-none',
                isCinematic
                  ? 'border-accent/50 text-accent hover:border-accent'
                  : 'border-primary/30 text-primary hover:border-primary',
              ].join(' ')}
              href={video.watchURL}
              rel="noreferrer"
              target="_blank"
            >
              {getVideoLabel(video)}

              <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}
