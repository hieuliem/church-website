'use client'

import Image from 'next/image'
import { useEffect, useMemo, useState } from 'react'

import type { Broadcast } from '@/integrations/broadcast'
import { SiteContainer } from '@/shared/components'

import { getCountdownParts } from '../lib/countdown'

type LivestreamHeroProps = {
  broadcast: Broadcast
  initialNow: string
}

type DisplayStatus = 'upcoming' | 'live' | 'replay'

function toTimestamp(value: string | null): number | null {
  if (!value) {
    return null
  }

  const timestamp = new Date(value).getTime()

  return Number.isNaN(timestamp) ? null : timestamp
}

function getCurrentStatus(broadcast: Broadcast, now: Date): DisplayStatus {
  const currentTime = now.getTime()

  const startTime = toTimestamp(broadcast.actualStartTime ?? broadcast.scheduledStartTime)

  const endTime = toTimestamp(broadcast.actualEndTime ?? broadcast.scheduledEndTime)

  if (startTime !== null && currentTime < startTime) {
    return 'upcoming'
  }

  if (endTime !== null && currentTime >= endTime) {
    return 'replay'
  }

  if (broadcast.state === 'live' || (startTime !== null && currentTime >= startTime)) {
    return 'live'
  }

  if (broadcast.state === 'replay' || broadcast.state === 'archived') {
    return 'replay'
  }

  return 'upcoming'
}

function formatScheduledTime(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
    timeZoneName: 'short',
  }).format(date)
}

export function LivestreamHero({ broadcast, initialNow }: LivestreamHeroProps) {
  const [now, setNow] = useState(() => new Date(initialNow))

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date())
    }, 1000)

    return () => {
      window.clearInterval(interval)
    }
  }, [])

  const status = getCurrentStatus(broadcast, now)

  const countdown = useMemo(
    () =>
      broadcast.scheduledStartTime ? getCountdownParts(broadcast.scheduledStartTime, now) : null,
    [broadcast.scheduledStartTime, now],
  )

  const thumbnailURL = broadcast.media.thumbnailURL

  return (
    <section
      aria-labelledby="livestream-heading"
      className="relative isolate min-h-[620px] overflow-hidden bg-neutral-950 text-white"
    >
      {status === 'upcoming' && thumbnailURL ? (
        <Image
          src={thumbnailURL}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-55"
        />
      ) : null}

      {status === 'upcoming' ? (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/30"
          />

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25"
          />
        </>
      ) : null}

      <SiteContainer className="relative z-10 flex min-h-[620px] items-center py-24">
        {status === 'upcoming' ? (
          countdown ? (
            <UpcomingBroadcast broadcast={broadcast} countdown={countdown} />
          ) : (
            <div className="max-w-3xl">
              <p className="text-white/80">The broadcast schedule is not available.</p>
            </div>
          )
        ) : (
          <BroadcastPlayer broadcast={broadcast} status={status} />
        )}
      </SiteContainer>
    </section>
  )
}

type UpcomingBroadcastProps = {
  broadcast: Broadcast
  countdown: ReturnType<typeof getCountdownParts>
}

function UpcomingBroadcast({ broadcast, countdown }: UpcomingBroadcastProps) {
  const scheduledTime = broadcast.scheduledStartTime
    ? formatScheduledTime(broadcast.scheduledStartTime)
    : ''

  return (
    <div className="max-w-3xl">
      <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-4 py-2 text-sm font-semibold backdrop-blur-sm">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-red-500" />
        Upcoming Livestream
      </div>

      <p className="mt-8 text-sm font-semibold uppercase tracking-[0.2em] text-white/75">
        {broadcast.description || 'Join us for Sunday Mass'}
      </p>

      <h1
        id="livestream-heading"
        className="mt-4 text-balance font-serif text-4xl font-semibold leading-tight sm:text-5xl lg:text-7xl"
      >
        {broadcast.title}
      </h1>

      {scheduledTime ? (
        <p className="mt-5 text-lg font-medium text-white/85 sm:text-xl">{scheduledTime}</p>
      ) : null}

      <CountdownDisplay countdown={countdown} />

      <a
        href={broadcast.media.watchURL}
        target="_blank"
        rel="noreferrer"
        className="mt-9 inline-flex min-h-12 items-center justify-center rounded-md bg-white px-7 py-3 font-semibold text-neutral-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
      >
        {broadcast.ctaLabel || 'Watch on YouTube'}
      </a>
    </div>
  )
}

type BroadcastPlayerProps = {
  broadcast: Broadcast
  status: Exclude<DisplayStatus, 'upcoming'>
}

function BroadcastPlayer({ broadcast, status }: BroadcastPlayerProps) {
  const isLive = status === 'live'

  const badgeLabel = isLive ? 'Live' : 'Replay'

  const heading =
    broadcast.description ||
    broadcast.title ||
    (isLive ? 'Sunday Mass is live now' : 'Watch the latest parish broadcast')

  return (
    <div className="w-full">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div
              className={
                isLive
                  ? 'inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-bold uppercase tracking-[0.12em] text-white'
                  : 'inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-bold uppercase tracking-[0.12em] text-white'
              }
            >
              <span
                aria-hidden="true"
                className={
                  isLive
                    ? 'h-2.5 w-2.5 animate-pulse rounded-full bg-white'
                    : 'h-2.5 w-2.5 rounded-full bg-white/70'
                }
              />

              {badgeLabel}
            </div>

            <h1
              id="livestream-heading"
              className="mt-4 font-serif text-3xl font-semibold sm:text-4xl lg:text-5xl"
            >
              {heading}
            </h1>
          </div>

          <a
            href={broadcast.media.watchURL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border border-white/25 px-5 py-2.5 text-sm font-semibold transition hover:bg-white hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {broadcast.ctaLabel || 'Open on YouTube'}
          </a>
        </div>

        {broadcast.media.embedURL ? (
          <div className="aspect-video overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl">
            <iframe
              src={broadcast.media.embedURL}
              title={broadcast.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        ) : (
          <div className="rounded-2xl border border-white/15 bg-white/10 px-6 py-16 text-center">
            <p className="text-lg text-white/80">The video player could not be loaded.</p>

            <a
              href={broadcast.media.watchURL}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex min-h-12 items-center justify-center rounded-md bg-white px-6 py-3 font-semibold text-neutral-950"
            >
              Watch on YouTube
            </a>
          </div>
        )}
      </div>
    </div>
  )
}

function CountdownDisplay({ countdown }: { countdown: ReturnType<typeof getCountdownParts> }) {
  const items = [
    {
      label: 'Days',
      value: countdown.days,
    },
    {
      label: 'Hours',
      value: countdown.hours,
    },
    {
      label: 'Minutes',
      value: countdown.minutes,
    },
    {
      label: 'Seconds',
      value: countdown.seconds,
    },
  ]

  return (
    <div
      aria-label={`Livestream begins in ${countdown.days} days, ${countdown.hours} hours, ${countdown.minutes} minutes, and ${countdown.seconds} seconds`}
      className="mt-8 grid max-w-xl grid-cols-4 gap-2 sm:gap-4"
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-white/15 bg-black/30 px-2 py-4 text-center backdrop-blur-md sm:px-4 sm:py-5"
        >
          <span className="block font-serif text-2xl font-semibold tabular-nums sm:text-4xl">
            {String(item.value).padStart(2, '0')}
          </span>

          <span className="mt-1 block text-[0.65rem] font-semibold uppercase tracking-[0.13em] text-white/65 sm:text-xs">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  )
}
