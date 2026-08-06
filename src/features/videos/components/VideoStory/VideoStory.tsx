import { ArrowUpRight, Play } from 'lucide-react'
import Image from 'next/image'

import { ArticleMeta, EditorialEyebrow, EditorialHeading } from '@/design-system'

import { formatVideoDate, formatVideoDuration } from '../../lib/formatVideoMeta'
import type { LatestVideo } from '../../types'

export type VideoStoryProps = {
  video: LatestVideo
  eyebrow?: string
  className?: string
}

function getVideoDate(video: LatestVideo): string | null {
  return formatVideoDate(video.actualEndTime ?? video.actualStartTime ?? video.publishedAt)
}

export function VideoStory({ video, eyebrow = 'Parish Update', className }: VideoStoryProps) {
  const publishedDate = getVideoDate(video)
  const duration = formatVideoDuration(video.duration)

  return (
    <article
      className={[
        'group grid overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm sm:grid-cols-[minmax(240px,0.8fr)_minmax(0,1.2fr)]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      data-video-story
    >
      <a
        aria-label={`Watch: ${video.title}`}
        className="relative block min-h-[240px] overflow-hidden bg-neutral-950 sm:min-h-full"
        href={video.watchURL}
        rel="noreferrer"
        target="_blank"
      >
        {video.thumbnailURL ? (
          <Image
            src={video.thumbnailURL}
            alt=""
            fill
            sizes="(max-width: 639px) 100vw, 40vw"
            className="object-cover transition-transform duration-700 ease-out motion-reduce:transition-none group-hover:scale-[1.04]"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/80 to-neutral-950" />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/10"
        />

        <div className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-black/35 text-white shadow-xl backdrop-blur-md transition duration-500 motion-reduce:transition-none group-hover:scale-105 group-hover:bg-black/50">
            <Play aria-hidden="true" className="ml-0.5 h-6 w-6 fill-current" strokeWidth={1.5} />
          </span>
        </div>

        {duration ? (
          <span className="absolute bottom-4 right-4 rounded-full border border-white/25 bg-black/40 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
            {duration}
          </span>
        ) : null}
      </a>

      <div className="flex flex-col justify-center p-7 sm:p-9 lg:p-10">
        <EditorialEyebrow>{eyebrow}</EditorialEyebrow>

        <EditorialHeading as="h3" className="mt-4 max-w-[22ch]" size="sm">
          {video.title}
        </EditorialHeading>

        <ArticleMeta className="mt-5" date={publishedDate} readingTime={duration} />

        {video.description ? (
          <p className="mt-6 max-h-24 overflow-hidden text-pretty text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            {video.description}
          </p>
        ) : null}

        <a
          aria-label={`Watch video: ${video.title}`}
          className="mt-7 inline-flex w-fit items-center gap-2 border-b border-primary/30 pb-1 text-xs font-semibold uppercase tracking-[0.13em] text-primary transition-colors duration-300 hover:border-primary motion-reduce:transition-none"
          href={video.watchURL}
          rel="noreferrer"
          target="_blank"
        >
          Watch Video
          <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
        </a>
      </div>
    </article>
  )
}
