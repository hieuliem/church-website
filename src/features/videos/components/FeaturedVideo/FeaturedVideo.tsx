'use client'

import { Play } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'

import { ArticleMeta, EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { splitEditorialTitle } from '@/features/editorial/lib/splitEditorialTitle'

import type { LatestVideo } from '../../types'
import {
  formatVideoDate,
  formatVideoDuration,
  formatVideoViewCount,
} from '../../lib/formatVideoMeta'

export type FeaturedVideoProps = {
  video: LatestVideo
  eyebrow?: string
  className?: string
  tone?: 'default' | 'cinematic'
  isPlaying?: boolean
  onPlay?: () => void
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

function getPlaybackURL(embedURL: string): string {
  const url = new URL(embedURL)

  if (url.hostname === 'www.youtube.com' || url.hostname === 'youtube.com') {
    url.hostname = 'www.youtube-nocookie.com'
  }

  url.searchParams.set('autoplay', '1')
  url.searchParams.set('rel', '0')

  return url.toString()
}

export function FeaturedVideo({
  video,
  eyebrow,
  className,
  tone = 'default',
  isPlaying,
  onPlay,
}: FeaturedVideoProps) {
  const [isInternallyPlaying, setIsInternallyPlaying] = useState(false)
  const playing = isPlaying ?? isInternallyPlaying
  const isCinematic = tone === 'cinematic'
  const publishedDate = getVideoDate(video)
  const duration = formatVideoDuration(video.duration)
  const viewCount = formatVideoViewCount(video.viewCount)
  const playerID = `featured-video-player-${video.id}`
  const { title, subtitle } = splitEditorialTitle(video.title)

  const metaItems = [
    {
      key: 'type',
      label: video.state === 'replay' ? 'Replay' : 'Video',
    },
    ...(viewCount ? [{ key: 'views', label: viewCount }] : []),
  ]

  function handlePlay() {
    if (onPlay) {
      onPlay()
      return
    }

    setIsInternallyPlaying(true)
  }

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
      {playing ? (
        <div className="relative aspect-video w-full overflow-hidden bg-neutral-950" id={playerID}>
          <iframe
            src={getPlaybackURL(video.embedURL)}
            title={`${getVideoLabel(video)}: ${video.title}`}
            className="absolute inset-0 h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="grid lg:grid-cols-[minmax(0,1.3fr)_minmax(340px,0.7fr)]">
          <div
            className="relative min-h-[300px] overflow-hidden bg-neutral-950 sm:min-h-[440px] lg:min-h-[620px]"
            id={playerID}
          >
            <>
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

              <button
                type="button"
                aria-label={`${getVideoLabel(video)} here: ${video.title}`}
                className="absolute inset-0 flex cursor-pointer items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                onClick={handlePlay}
              >
                <span className="flex h-20 w-20 items-center justify-center rounded-full border border-white/45 bg-black/35 text-white shadow-2xl backdrop-blur-md transition duration-500 motion-reduce:transition-none group-hover:scale-105 group-hover:border-white/70 group-hover:bg-black/50 sm:h-24 sm:w-24">
                  <Play
                    aria-hidden="true"
                    className="ml-1 h-8 w-8 fill-current sm:h-10 sm:w-10"
                    strokeWidth={1.5}
                  />
                </span>
              </button>

              <div className="pointer-events-none absolute bottom-0 left-0 right-0 flex items-end justify-between gap-4 p-6 sm:p-8">
                <span className="rounded-full border border-white/25 bg-black/35 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-md">
                  {video.state === 'replay' ? 'Replay' : 'Watch'}
                </span>

                {duration ? (
                  <span className="rounded-full border border-white/25 bg-black/35 px-3 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-md">
                    {duration}
                  </span>
                ) : null}
              </div>
            </>
          </div>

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
                balance={false}
                className="mt-5 max-w-none text-3xl sm:text-4xl lg:text-[clamp(1.35rem,2.1vw,2rem)]"
                size="lg"
                tone={isCinematic ? 'inverse' : 'default'}
              >
                <span className="block">{title}</span>

                {subtitle ? (
                  <span
                    className={[
                      'mt-3 block font-sans text-sm font-semibold uppercase leading-6 tracking-[0.2em] sm:text-base',
                      isCinematic ? 'text-accent/85' : 'text-primary/70',
                    ].join(' ')}
                  >
                    {subtitle}
                  </span>
                ) : null}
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

              <button
                type="button"
                aria-label={`${getVideoLabel(video)}: ${video.title}`}
                aria-controls={playerID}
                className={[
                  'mt-9 inline-flex w-fit items-center gap-2 border-b pb-1 text-sm font-semibold uppercase tracking-[0.13em] transition-colors duration-300 motion-reduce:transition-none',
                  isCinematic
                    ? 'border-accent/50 text-accent hover:border-accent'
                    : 'border-primary/30 text-primary hover:border-primary',
                ].join(' ')}
                onClick={handlePlay}
              >
                {getVideoLabel(video)}

                <Play aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  )
}
