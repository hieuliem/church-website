'use client'

import { ArrowUpRight, Play, Radio, Sparkles, X } from 'lucide-react'
import Image from 'next/image'
import { type KeyboardEvent, useId, useState } from 'react'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { formatVideoDate, formatVideoDuration } from '@/features/videos/lib/formatVideoMeta'

import {
  formatScheduledDateTime,
  formatWatchingCount,
  getYouTubeNoCookieEmbedURL,
} from '../lib/formatVaticanMeta'
import type { VaticanNewsFeed, VaticanNewsItem } from '../types'
import { VaticanVideoPlayerModal } from './VaticanVideoPlayerModal'

type TabID = 'featured' | 'live' | 'videos' | 'shorts'

export type VaticanNewsSectionCopy = {
  eyebrow: string
  heading: string
  description: string
  featuredTabLabel: string
}

type VaticanNewsTabsProps = {
  feed: VaticanNewsFeed
  copy?: Partial<VaticanNewsSectionCopy>
}

const defaultCopy: VaticanNewsSectionCopy = {
  eyebrow: 'Vatican News',
  heading: 'From the Heart of the Church.',
  description:
    'Follow live papal liturgies, daily Vatican dispatches, and brief reflections from Vatican News English.',
  featuredTabLabel: 'Featured',
}

type SpotlightCopy = {
  badge: string
  eyebrow: string
  actionLabel: string
  isLiveDot: boolean
  icon: 'radio' | 'sparkles'
}

function getLiveStatusCopy(status: VaticanNewsFeed['live']['status']): SpotlightCopy {
  switch (status) {
    case 'live':
      return {
        badge: 'Live now',
        eyebrow: 'Live Broadcast',
        actionLabel: 'Watch live here',
        isLiveDot: true,
        icon: 'radio',
      }
    case 'upcoming':
      return {
        badge: 'Upcoming livestream',
        eyebrow: 'Next Livestream',
        actionLabel: 'Preview broadcast',
        isLiveDot: false,
        icon: 'radio',
      }
    case 'replay':
      return {
        badge: 'Most recent livestream',
        eyebrow: 'Recent Broadcast',
        actionLabel: 'Watch replay here',
        isLiveDot: false,
        icon: 'radio',
      }
    default:
      return {
        badge: 'Broadcast',
        eyebrow: 'Broadcast',
        actionLabel: 'Watch here',
        isLiveDot: false,
        icon: 'radio',
      }
  }
}

function getFeaturedStatusCopy(item: VaticanNewsItem, tabLabel: string): SpotlightCopy {
  if (item.liveStatus === 'live') {
    return {
      badge: 'Live now',
      eyebrow: tabLabel,
      actionLabel: 'Watch live here',
      isLiveDot: true,
      icon: 'sparkles',
    }
  }

  if (item.liveStatus === 'upcoming') {
    return {
      badge: 'Upcoming livestream',
      eyebrow: tabLabel,
      actionLabel: 'Preview broadcast',
      isLiveDot: false,
      icon: 'sparkles',
    }
  }

  return {
    badge: tabLabel,
    eyebrow: tabLabel,
    actionLabel: 'Watch here',
    isLiveDot: false,
    icon: 'sparkles',
  }
}

function getBroadcastMetaLine(item: VaticanNewsItem): string | null {
  if (item.liveStatus === 'live') {
    const watching = formatWatchingCount(item.concurrentViewers)

    return watching || 'Streaming live from the Vatican'
  }

  if (item.liveStatus === 'upcoming') {
    const scheduled = formatScheduledDateTime(item.scheduledStartTime)

    return scheduled ? `Scheduled for ${scheduled}` : 'Upcoming papal broadcast'
  }

  const date = formatVideoDate(item.actualEndTime ?? item.actualStartTime ?? item.publishedAt)
  const duration = formatVideoDuration(item.duration)

  return [date, duration].filter(Boolean).join(' · ') || null
}

function getSecondaryBroadcastBadge(item: VaticanNewsItem): string {
  if (item.liveStatus === 'live') {
    return 'Live now'
  }

  if (item.liveStatus === 'upcoming') {
    return 'Upcoming'
  }

  if (item.kind === 'collaboration') {
    return 'Collaboration'
  }

  return 'Replay'
}

type SpotlightCardProps = {
  item: VaticanNewsItem
  copy: SpotlightCopy
  isPlaying: boolean
  onPlay: () => void
  onClosePlayer: () => void
}

function SpotlightCard({
  item,
  copy,
  isPlaying,
  onPlay,
  onClosePlayer,
}: SpotlightCardProps) {
  const metaLine = getBroadcastMetaLine(item)
  const duration = formatVideoDuration(item.duration)

  return (
    <article className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
      <div className="grid lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.85fr)]">
        <div className="relative aspect-video w-full overflow-hidden bg-neutral-950 lg:aspect-auto lg:min-h-[340px]">
          {isPlaying ? (
            <iframe
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="absolute inset-0 h-full w-full border-0"
              src={getYouTubeNoCookieEmbedURL(item.embedURL)}
              title={item.title}
            />
          ) : (
            <>
              {item.thumbnailURL ? (
                <Image
                  alt=""
                  className="object-cover transition-transform duration-700 ease-out motion-reduce:transition-none hover:scale-[1.02]"
                  fill
                  sizes="(max-width: 1023px) 100vw, 60vw"
                  src={item.thumbnailURL}
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary/70 to-neutral-950" />
              )}

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/15"
              />

              <button
                aria-label={`${copy.actionLabel}: ${item.title}`}
                className="group absolute inset-0 flex cursor-pointer items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                onClick={onPlay}
                type="button"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/45 bg-black/40 text-white shadow-xl backdrop-blur-md transition duration-500 motion-reduce:transition-none group-hover:scale-105 group-hover:border-white/75 group-hover:bg-black/55 sm:h-20 sm:w-20">
                  <Play
                    aria-hidden="true"
                    className="ml-0.5 h-7 w-7 fill-current sm:h-8 sm:w-8"
                    strokeWidth={1.5}
                  />
                </span>
              </button>

              <div className="pointer-events-none absolute bottom-0 left-0 right-0 flex items-center justify-between gap-3 p-4 sm:p-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/45 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-md">
                  {copy.isLiveDot ? (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-rose-500 motion-safe:animate-pulse"
                    />
                  ) : copy.icon === 'sparkles' ? (
                    <Sparkles aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                  ) : (
                    <Radio aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                  {copy.badge}
                </span>

                {duration ? (
                  <span className="rounded-full border border-white/25 bg-black/45 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                    {duration}
                  </span>
                ) : null}
              </div>
            </>
          )}
        </div>

        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            {copy.eyebrow}
          </p>

          <h4 className="mt-3 font-serif text-2xl font-semibold leading-snug text-foreground sm:text-3xl">
            {item.title}
          </h4>

          {metaLine ? (
            <p className="mt-3 text-sm font-medium text-muted-foreground">{metaLine}</p>
          ) : null}

          {item.description ? (
            <p className="mt-5 line-clamp-3 text-sm leading-7 text-muted-foreground sm:text-base">
              {item.description}
            </p>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            {isPlaying ? (
              <button
                className="inline-flex cursor-pointer items-center gap-2 border-b border-border pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground transition hover:border-foreground hover:text-foreground"
                onClick={onClosePlayer}
                type="button"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                Close player
              </button>
            ) : (
              <button
                className="inline-flex cursor-pointer items-center gap-2 border-b border-primary/40 pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-primary transition hover:border-primary"
                onClick={onPlay}
                type="button"
              >
                {copy.actionLabel}
                <Play aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            )}

            <a
              className="inline-flex items-center gap-1.5 border-b border-border/80 pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground transition hover:border-primary hover:text-primary"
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
    </article>
  )
}

type SecondaryMediaRowProps = {
  heading: string
  items: VaticanNewsItem[]
  actionHref?: string | null
  actionLabel?: string
  onSelect: (item: VaticanNewsItem) => void
}

function SecondaryMediaRow({
  heading,
  items,
  actionHref,
  actionLabel,
  onSelect,
}: SecondaryMediaRowProps) {
  if (items.length === 0) {
    return null
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          {heading}
        </p>

        {actionHref && actionLabel ? (
          <a
            className="inline-flex items-center gap-1 border-b border-primary/30 pb-0.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary transition hover:border-primary"
            href={actionHref}
            rel="noreferrer"
            target="_blank"
          >
            {actionLabel}
            <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
          </a>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((broadcast) => {
          const meta = getBroadcastMetaLine(broadcast)
          const duration = formatVideoDuration(broadcast.duration)

          return (
            <button
              key={broadcast.id}
              className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-border/80 bg-card text-left shadow-sm transition hover:border-primary/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              onClick={() => onSelect(broadcast)}
              type="button"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-neutral-950">
                {broadcast.thumbnailURL ? (
                  <Image
                    alt=""
                    className="object-cover transition-transform duration-500 ease-out motion-reduce:transition-none group-hover:scale-[1.03]"
                    fill
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                    src={broadcast.thumbnailURL}
                  />
                ) : null}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"
                />

                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/45 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm">
                  {getSecondaryBroadcastBadge(broadcast)}
                </span>

                {duration ? (
                  <span className="absolute bottom-3 right-3 rounded-full border border-white/25 bg-black/50 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                    {duration}
                  </span>
                ) : null}

                <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/45 bg-black/45 text-white backdrop-blur-sm">
                    <Play
                      aria-hidden="true"
                      className="ml-0.5 h-4 w-4 fill-current"
                      strokeWidth={1.5}
                    />
                  </span>
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                <h5 className="line-clamp-2 font-serif text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
                  {broadcast.title}
                </h5>
                {meta ? <p className="mt-2.5 text-xs text-muted-foreground">{meta}</p> : null}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function VaticanNewsTabs({ feed, copy }: VaticanNewsTabsProps) {
  const eyebrow = copy?.eyebrow?.trim() || defaultCopy.eyebrow
  const heading = copy?.heading?.trim() || defaultCopy.heading
  const description = copy?.description?.trim() || defaultCopy.description
  const featuredTabLabel = copy?.featuredTabLabel?.trim() || defaultCopy.featuredTabLabel

  const hasFeatured = Boolean(feed.featured)

  const tabs: Array<{ id: TabID; label: string }> = [
    ...(hasFeatured ? [{ id: 'featured' as const, label: featuredTabLabel }] : []),
    { id: 'live', label: 'Live now' },
    { id: 'videos', label: 'Videos' },
    { id: 'shorts', label: 'Shorts' },
  ]

  const initialTab: TabID = hasFeatured
    ? 'featured'
    : feed.live.primary
      ? 'live'
      : feed.videos.length > 0
        ? 'videos'
        : 'shorts'

  const [activeTab, setActiveTab] = useState<TabID>(initialTab)
  const [inlinePlayingTab, setInlinePlayingTab] = useState<'featured' | 'live' | null>(null)
  const [modalItem, setModalItem] = useState<VaticanNewsItem | null>(null)
  const tabGroupID = useId()

  function getTabID(id: TabID) {
    return `${tabGroupID}-tab-${id}`
  }

  function getPanelID(id: TabID) {
    return `${tabGroupID}-panel-${id}`
  }

  function selectTab(nextTab: TabID) {
    setActiveTab(nextTab)

    if (inlinePlayingTab && inlinePlayingTab !== nextTab) {
      setInlinePlayingTab(null)
    }
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    let nextIndex = currentIndex

    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % tabs.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1
    } else {
      return
    }

    event.preventDefault()

    const nextTab = tabs[nextIndex]
    selectTab(nextTab.id)

    requestAnimationFrame(() => {
      document.getElementById(getTabID(nextTab.id))?.focus()
    })
  }

  const primaryLive = feed.live.primary
  const liveCopy = getLiveStatusCopy(feed.live.status)
  const isCurrentlyLive = feed.live.status === 'live'

  return (
    <section aria-labelledby="vatican-news-heading" className="mt-14 sm:mt-16 lg:mt-20">
      <div className="grid items-end gap-6 border-t border-border/70 pt-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:pt-16">
        <div className="max-w-3xl">
          <EditorialEyebrow>{eyebrow}</EditorialEyebrow>

          <EditorialHeading
            as="h3"
            balance={false}
            className="mt-4"
            id="vatican-news-heading"
            size="lg"
          >
            {heading}
          </EditorialHeading>

          <SectionDivider className="mt-7" ornament />

          <p className="mt-7 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            {description}
          </p>
        </div>

        <a
          className="inline-flex w-fit items-center gap-1.5 border-b border-primary/30 pb-1 text-xs font-semibold uppercase tracking-[0.15em] text-primary transition hover:border-primary"
          href={feed.channelURL}
          rel="noreferrer"
          target="_blank"
        >
          @{feed.channelHandle}
          <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
        </a>
      </div>

      {/* Calm Tab Bar */}
      <div className="mt-8 border-b border-border/70">
        <div
          aria-label="Vatican News categories"
          className="flex flex-wrap items-center gap-1 sm:gap-2"
          role="tablist"
        >
          {tabs.map((tab, index) => {
            const selected = activeTab === tab.id

            return (
              <button
                key={tab.id}
                aria-controls={getPanelID(tab.id)}
                aria-selected={selected}
                className={[
                  'relative inline-flex cursor-pointer items-center gap-2 px-4 py-3 text-sm font-semibold tracking-wide transition',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                  selected ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                ].join(' ')}
                id={getTabID(tab.id)}
                onClick={() => selectTab(tab.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                role="tab"
                tabIndex={selected ? 0 : -1}
                type="button"
              >
                {tab.id === 'live' && isCurrentlyLive ? (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-rose-600 motion-safe:animate-pulse"
                  />
                ) : null}

                <span>{tab.label}</span>

                {selected ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary"
                  />
                ) : null}
              </button>
            )
          })}
        </div>
      </div>

      {/* Optional Panel 0: Admin-configured Featured Video */}
      {feed.featured ? (
        <div
          aria-labelledby={getTabID('featured')}
          className="mt-8"
          hidden={activeTab !== 'featured'}
          id={getPanelID('featured')}
          role="tabpanel"
          tabIndex={0}
        >
          <SpotlightCard
            copy={getFeaturedStatusCopy(feed.featured, featuredTabLabel)}
            isPlaying={inlinePlayingTab === 'featured'}
            item={feed.featured}
            onClosePlayer={() => setInlinePlayingTab(null)}
            onPlay={() => setInlinePlayingTab('featured')}
          />
        </div>
      ) : null}

      {/* Panel 1: Live now / Upcoming / Most recent livestream + Recent broadcasts + Collaborations */}
      <div
        aria-labelledby={getTabID('live')}
        className="mt-8"
        hidden={activeTab !== 'live'}
        id={getPanelID('live')}
        role="tabpanel"
        tabIndex={0}
      >
        <div className="space-y-8">
          {primaryLive ? (
            <SpotlightCard
              copy={liveCopy}
              isPlaying={inlinePlayingTab === 'live'}
              item={primaryLive}
              onClosePlayer={() => setInlinePlayingTab(null)}
              onPlay={() => setInlinePlayingTab('live')}
            />
          ) : (
            <div className="rounded-2xl border border-border/80 bg-card p-8 text-center">
              <p className="text-base text-muted-foreground">
                No Vatican News livestream is active or scheduled right now.
              </p>
              <a
                className="mt-4 inline-flex items-center gap-1.5 border-b border-primary/35 pb-0.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary transition hover:border-primary"
                href={`${feed.channelURL}/streams`}
                rel="noreferrer"
                target="_blank"
              >
                View broadcasts on YouTube
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
              </a>
            </div>
          )}

          <SecondaryMediaRow
            heading="Recent broadcasts"
            items={feed.live.additional}
            onSelect={setModalItem}
          />

          <SecondaryMediaRow
            actionHref={feed.collaborationsPlaylistURL}
            actionLabel="View playlist"
            heading="Collaborations"
            items={feed.collaborations}
            onSelect={setModalItem}
          />
        </div>
      </div>

      {/* Panel 2: Videos */}
      <div
        aria-labelledby={getTabID('videos')}
        className="mt-8"
        hidden={activeTab !== 'videos'}
        id={getPanelID('videos')}
        role="tabpanel"
        tabIndex={0}
      >
        {feed.videos.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {feed.videos.map((video) => {
              const date = formatVideoDate(video.publishedAt)
              const duration = formatVideoDuration(video.duration)

              return (
                <button
                  key={video.id}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-border/80 bg-card text-left shadow-sm transition hover:border-primary/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  onClick={() => setModalItem(video)}
                  type="button"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-neutral-950">
                    {video.thumbnailURL ? (
                      <Image
                        alt=""
                        className="object-cover transition-transform duration-500 ease-out motion-reduce:transition-none group-hover:scale-[1.03]"
                        fill
                        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                        src={video.thumbnailURL}
                      />
                    ) : null}

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"
                    />

                    {duration ? (
                      <span className="absolute bottom-3 right-3 rounded-full border border-white/25 bg-black/50 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                        {duration}
                      </span>
                    ) : null}

                    <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/45 bg-black/45 text-white backdrop-blur-sm">
                        <Play
                          aria-hidden="true"
                          className="ml-0.5 h-5 w-5 fill-current"
                          strokeWidth={1.5}
                        />
                      </span>
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <h4 className="line-clamp-2 font-serif text-lg font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
                      {video.title}
                    </h4>

                    {date ? <p className="mt-3 text-xs text-muted-foreground">{date}</p> : null}
                  </div>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-border/80 bg-card p-8 text-center">
            <p className="text-base text-muted-foreground">
              Recent videos from Vatican News are temporarily unavailable.
            </p>
          </div>
        )}
      </div>

      {/* Panel 3: Shorts */}
      <div
        aria-labelledby={getTabID('shorts')}
        className="mt-8"
        hidden={activeTab !== 'shorts'}
        id={getPanelID('shorts')}
        role="tabpanel"
        tabIndex={0}
      >
        {feed.shorts.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {feed.shorts.map((short) => {
              const duration = formatVideoDuration(short.duration)

              return (
                <button
                  key={short.id}
                  className="group relative aspect-[9/16] w-full cursor-pointer overflow-hidden rounded-2xl border border-border/80 bg-neutral-950 text-left shadow-sm transition hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  onClick={() => setModalItem(short)}
                  type="button"
                >
                  {short.thumbnailURL ? (
                    <Image
                      alt=""
                      className="object-cover transition-transform duration-500 ease-out motion-reduce:transition-none group-hover:scale-[1.03]"
                      fill
                      sizes="(max-width: 1023px) 50vw, 25vw"
                      src={short.thumbnailURL}
                    />
                  ) : null}

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/15"
                  />

                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-black/35 text-white backdrop-blur-sm transition duration-300 group-hover:scale-105 group-hover:border-white/70 group-hover:bg-black/55">
                      <Play
                        aria-hidden="true"
                        className="ml-0.5 h-5 w-5 fill-current"
                        strokeWidth={1.5}
                      />
                    </span>
                  </span>

                  <div className="absolute inset-x-0 bottom-0 p-4">
                    {duration ? (
                      <span className="inline-block rounded-full border border-white/25 bg-black/45 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                        {duration}
                      </span>
                    ) : null}

                    <h4 className="mt-2 line-clamp-3 font-serif text-sm font-semibold leading-snug text-white sm:text-base">
                      {short.title}
                    </h4>
                  </div>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-border/80 bg-card p-8 text-center">
            <p className="text-base text-muted-foreground">
              Recent Shorts from Vatican News are temporarily unavailable.
            </p>
          </div>
        )}
      </div>

      <VaticanVideoPlayerModal item={modalItem} onClose={() => setModalItem(null)} />
    </section>
  )
}
