'use client'

import Image from 'next/image'
import type { ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'

import type { Livestream, Media } from '@/payload-types'
import { SiteContainer } from '@/shared/components'

import { getCountdownParts } from '../lib/countdown'
import {
    getYouTubeEmbedURL,
    getYouTubeThumbnailURL,
} from '../lib/youtube'

type LivestreamHeroProps = {
    livestream: Livestream
    fallback: ReactNode
}

type DisplayStatus = 'upcoming' | 'live' | 'ended'

function getCurrentStatus(
    livestream: Pick<Livestream, 'startAt' | 'endAt'>,
    now: Date,
): DisplayStatus {
    const currentTime = now.getTime()
    const startTime = new Date(livestream.startAt).getTime()
    const endTime = new Date(livestream.endAt).getTime()

    if (currentTime < startTime) {
        return 'upcoming'
    }

    if (currentTime < endTime) {
        return 'live'
    }

    return 'ended'
}

function getUploadedMediaURL(
    media: Livestream['thumbnail'],
): string | null {
    if (!media || typeof media === 'string' || typeof media === 'number') {
        return null
    }

    return (media as Media).url ?? null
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

export function LivestreamHero({
    livestream,
    fallback,
}: LivestreamHeroProps) {
    const [now, setNow] = useState(() => new Date())

    useEffect(() => {
        const interval = window.setInterval(() => {
            setNow(new Date())
        }, 1000)

        return () => window.clearInterval(interval)
    }, [])

    const status = getCurrentStatus(livestream, now)

    const countdown = useMemo(
        () => getCountdownParts(livestream.startAt, now),
        [livestream.startAt, now],
    )

    const embedURL = getYouTubeEmbedURL(livestream.youtubeURL)
    const youtubeThumbnail = getYouTubeThumbnailURL(
        livestream.youtubeURL,
    )

    const uploadedThumbnail = getUploadedMediaURL(
        livestream.thumbnail,
    )

    const thumbnailURL =
        uploadedThumbnail || youtubeThumbnail || null

    /*
     * Once the scheduled stream ends, restore the original
     * CMS-managed homepage Hero without requiring a refresh.
     */
    if (status === 'ended') {
        return fallback
    }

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
                    <UpcomingLivestream
                        livestream={livestream}
                        countdown={countdown}
                    />
                ) : (
                    <LivePlayer
                        livestream={livestream}
                        embedURL={embedURL}
                    />
                )}
            </SiteContainer>
        </section>
    )
}

type UpcomingLivestreamProps = {
    livestream: Livestream
    countdown: ReturnType<typeof getCountdownParts>
}

function UpcomingLivestream({
    livestream,
    countdown,
}: UpcomingLivestreamProps) {
    const scheduledTime = formatScheduledTime(
        livestream.startAt,
    )

    return (
        <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-4 py-2 text-sm font-semibold backdrop-blur-sm">
                <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-red-500"
                />

                Upcoming Livestream
            </div>

            <p className="mt-8 text-sm font-semibold uppercase tracking-[0.2em] text-white/75">
                {livestream.preLiveMessage ||
                    'Join us for Sunday Mass'}
            </p>

            <h1
                id="livestream-heading"
                className="mt-4 text-balance font-serif text-4xl font-semibold leading-tight sm:text-5xl lg:text-7xl"
            >
                {livestream.title}
            </h1>

            {scheduledTime ? (
                <p className="mt-5 text-lg font-medium text-white/85 sm:text-xl">
                    {scheduledTime}
                </p>
            ) : null}

            <CountdownDisplay countdown={countdown} />

            <a
                href={livestream.youtubeURL}
                target="_blank"
                rel="noreferrer"
                className="mt-9 inline-flex min-h-12 items-center justify-center rounded-md bg-white px-7 py-3 font-semibold text-neutral-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
            >
                {livestream.buttonLabel || 'Watch on YouTube'}
            </a>
        </div>
    )
}

function CountdownDisplay({
    countdown,
}: {
    countdown: ReturnType<typeof getCountdownParts>
}) {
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

type LivePlayerProps = {
    livestream: Livestream
    embedURL: string | null
}

function LivePlayer({
    livestream,
    embedURL,
}: LivePlayerProps) {
    return (
        <div className="w-full">
            <div className="mx-auto max-w-6xl">
                <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-bold uppercase tracking-[0.12em] text-white">
                            <span
                                aria-hidden="true"
                                className="h-2.5 w-2.5 animate-pulse rounded-full bg-white"
                            />

                            Live
                        </div>

                        <h1
                            id="livestream-heading"
                            className="mt-4 font-serif text-3xl font-semibold sm:text-4xl lg:text-5xl"
                        >
                            {livestream.liveMessage ||
                                livestream.title ||
                                'Sunday Mass is live now'}
                        </h1>
                    </div>

                    <a
                        href={livestream.youtubeURL}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border border-white/25 px-5 py-2.5 text-sm font-semibold transition hover:bg-white hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                        Open on YouTube
                    </a>
                </div>

                {embedURL ? (
                    <div className="aspect-video overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl">
                        <iframe
                            src={embedURL}
                            title={livestream.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                            className="h-full w-full"
                        />
                    </div>
                ) : (
                    <div className="rounded-2xl border border-white/15 bg-white/10 px-6 py-16 text-center">
                        <p className="text-lg text-white/80">
                            The livestream player could not be loaded.
                        </p>

                        <a
                            href={livestream.youtubeURL}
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