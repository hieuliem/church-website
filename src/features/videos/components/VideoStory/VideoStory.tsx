'use client'

import Image from 'next/image'

import { splitEditorialTitle } from '@/features/editorial/lib/splitEditorialTitle'

import {
  formatVideoDate,
  formatVideoDuration,
  formatVideoViewCount,
} from '../../lib/formatVideoMeta'
import type { LatestVideo } from '../../types'

export type VideoStoryProps = {
  video: LatestVideo
  className?: string
  isActive?: boolean
  onSelect?: (video: LatestVideo) => void
}

function getVideoDate(video: LatestVideo): string | null {
  return formatVideoDate(video.actualEndTime ?? video.actualStartTime ?? video.publishedAt)
}

export function VideoStory({ video, className, isActive = false, onSelect }: VideoStoryProps) {
  const publishedDate = getVideoDate(video)
  const duration = formatVideoDuration(video.duration)
  const viewCount = formatVideoViewCount(video.viewCount)
  const { title, subtitle } = splitEditorialTitle(video.title)
  const details = [subtitle, publishedDate, duration, viewCount].filter(
    (detail): detail is string => Boolean(detail),
  )

  return (
    <article
      className={[
        'group relative overflow-hidden rounded-2xl border bg-white/[0.04] transition duration-300 motion-reduce:transition-none',
        isActive
          ? 'border-accent/70 shadow-[0_20px_55px_-35px_rgba(184,145,72,0.8)]'
          : 'border-white/10 hover:-translate-y-1 hover:border-white/25',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      data-video-story
    >
      <button
        type="button"
        aria-label={`Play here: ${video.title}`}
        aria-pressed={isActive}
        className="absolute inset-0 z-10 cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
        onClick={() => onSelect?.(video)}
      />

      <div className="relative aspect-video overflow-hidden bg-neutral-950">
        {video.thumbnailURL ? (
          <Image
            src={video.thumbnailURL}
            alt=""
            fill
            sizes="(max-width: 767px) 100vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out motion-reduce:transition-none group-hover:scale-[1.035]"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/80 to-neutral-950" />
        )}
      </div>

      <div className="p-5 sm:p-6">
        <h3 className="text-pretty font-serif text-xl font-semibold leading-snug text-white">
          {title}
        </h3>

        {details.length > 0 ? (
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-5 text-white/55">
            {details.map((detail, index) => (
              <span className="inline-flex items-center gap-x-2" key={`${detail}-${index}`}>
                {index > 0 ? <span aria-hidden="true">•</span> : null}
                <span className={index === 0 && subtitle ? 'font-semibold text-accent/85' : ''}>
                  {detail}
                </span>
              </span>
            ))}
          </p>
        ) : null}
      </div>
    </article>
  )
}
