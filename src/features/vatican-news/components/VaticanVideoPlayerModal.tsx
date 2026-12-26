'use client'

import { ArrowUpRight, X } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { formatVideoDate, formatVideoDuration } from '@/features/videos/lib/formatVideoMeta'

import {
  formatScheduledDateTime,
  formatWatchingCount,
  getYouTubeNoCookieEmbedURL,
} from '../lib/formatVaticanMeta'
import type { VaticanNewsItem } from '../types'

type VaticanVideoPlayerModalProps = {
  item: VaticanNewsItem | null
  onClose: () => void
}

function getModalBadge(item: VaticanNewsItem): string {
  if (item.kind === 'short') {
    return 'Vatican News · Short'
  }

  if (item.liveStatus === 'live') {
    return 'Vatican News · Live now'
  }

  if (item.liveStatus === 'upcoming') {
    return 'Vatican News · Upcoming livestream'
  }

  if (item.liveStatus === 'replay') {
    return 'Vatican News · Recent livestream'
  }

  if (item.kind === 'featured') {
    return 'Vatican News · Featured'
  }

  if (item.kind === 'collaboration') {
    return 'Vatican News · Collaboration'
  }

  return 'Vatican News · Video'
}

function getModalMeta(item: VaticanNewsItem): string | null {
  if (item.liveStatus === 'live') {
    return formatWatchingCount(item.concurrentViewers)
  }

  if (item.liveStatus === 'upcoming') {
    const scheduled = formatScheduledDateTime(item.scheduledStartTime)

    return scheduled ? `Scheduled for ${scheduled}` : null
  }

  const date = formatVideoDate(item.actualEndTime ?? item.actualStartTime ?? item.publishedAt)
  const duration = formatVideoDuration(item.duration)

  return [date, duration].filter(Boolean).join(' · ') || null
}

export function VaticanVideoPlayerModal({ item, onClose }: VaticanVideoPlayerModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!item) {
      return
    }

    const previousOverflow = document.body.style.overflow
    const previousActiveElement = document.activeElement as HTMLElement | null

    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      previousActiveElement?.focus?.()
    }
  }, [item, onClose])

  if (!item) {
    return null
  }

  const isShort = item.kind === 'short'
  const meta = getModalMeta(item)

  return (
    <div
      aria-labelledby="vatican-video-modal-title"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/80 p-4 backdrop-blur-sm sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
      role="dialog"
    >
      <div
        className={[
          'relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl border border-white/15 bg-neutral-950 text-white shadow-2xl',
          isShort ? 'max-w-sm' : 'max-w-4xl',
        ].join(' ')}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            {item.liveStatus === 'live' ? (
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-rose-500 motion-safe:animate-pulse"
              />
            ) : null}
            {getModalBadge(item)}
          </span>

          <button
            ref={closeButtonRef}
            aria-label="Close video player"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white/75 transition hover:border-white/35 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div
          className={[
            'relative w-full bg-black',
            isShort ? 'mx-auto aspect-[9/16] max-h-[65vh]' : 'aspect-video',
          ].join(' ')}
        >
          <iframe
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
            src={getYouTubeNoCookieEmbedURL(item.embedURL)}
            title={item.title}
          />
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h4
              className="line-clamp-2 font-serif text-base font-semibold leading-snug text-white sm:text-lg"
              id="vatican-video-modal-title"
            >
              {item.title}
            </h4>
            {meta ? <p className="mt-1 text-xs text-white/60">{meta}</p> : null}
          </div>

          <a
            className="inline-flex shrink-0 items-center gap-1.5 self-start border-b border-accent/45 pb-0.5 text-xs font-semibold uppercase tracking-[0.14em] text-accent transition hover:border-accent sm:self-center"
            href={item.watchURL}
            rel="noreferrer"
            target="_blank"
          >
            Open on YouTube
            <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
          </a>
        </div>
      </div>
    </div>
  )
}
