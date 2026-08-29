'use client'

import Link from 'next/link'
import { useEffect, useId, useState, useSyncExternalStore } from 'react'

import type { Homepage, Media } from '@/payload-types'
import type { FolderBulletin } from '@/features/bulletins'
import { EditorialEyebrow, EditorialHeading } from '@/design-system'
import { Media as MediaComponent } from '@/components/Media'

type ParishInformationData = NonNullable<Homepage['parishInformation']>

type MassScheduleData = NonNullable<ParishInformationData['massSchedule']>

type BulletinData = NonNullable<ParishInformationData['bulletin']>

type QuickNewsData = NonNullable<ParishInformationData['quickNews']>

type DeathNoticeData = NonNullable<ParishInformationData['deathNotice']>

type TabID = 'mass' | 'bulletin' | 'news' | 'death-notice'

type FreshTabID = Exclude<TabID, 'death-notice'>

const TAB_SEEN_STORAGE_PREFIX = 'chung-nhan:parish-information:seen:v1'

const TAB_SEEN_EVENT = 'chung-nhan:parish-information:seen'

function getTabSeenStorageKey(tabID: FreshTabID) {
  return `${TAB_SEEN_STORAGE_PREFIX}:${tabID}`
}

function subscribeToSeenTabs(onStoreChange: () => void) {
  const handleChange = () => onStoreChange()

  window.addEventListener('storage', handleChange)
  window.addEventListener(TAB_SEEN_EVENT, handleChange)

  return () => {
    window.removeEventListener('storage', handleChange)
    window.removeEventListener(TAB_SEEN_EVENT, handleChange)
  }
}

function getSeenTabSignature(tabID: FreshTabID) {
  try {
    return window.localStorage.getItem(getTabSeenStorageKey(tabID)) ?? ''
  } catch {
    return ''
  }
}

function useSeenTabSignature(tabID: FreshTabID) {
  return useSyncExternalStore(
    subscribeToSeenTabs,
    () => getSeenTabSignature(tabID),
    () => '',
  )
}

function markTabSeen(tabID: FreshTabID, signature: string) {
  try {
    window.localStorage.setItem(getTabSeenStorageKey(tabID), signature)
    window.dispatchEvent(new Event(TAB_SEEN_EVENT))
  } catch {
    // localStorage may be unavailable in privacy-restricted browsers.
  }
}

type ParishInformationTabsProps = {
  data: ParishInformationData
  latestBulletin?: FolderBulletin | null
}

function getMediaURL(file: BulletinData['file']): string | null {
  if (!file || typeof file === 'string' || typeof file === 'number') {
    return null
  }

  return (file as Media).url ?? null
}

function getUploadedMediaURL(file: number | Media | null | undefined): string | null {
  if (!file || typeof file === 'number') return null
  return file.url ?? null
}

function formatDate(value?: string | null): string | null {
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

export function ParishInformationTabs({ data, latestBulletin }: ParishInformationTabsProps) {
  const massSchedule: MassScheduleData = data.massSchedule ?? {}
  const bulletin: BulletinData = data.bulletin ?? {}
  const quickNews: QuickNewsData = data.quickNews ?? {}
  const deathNotice = data.deathNotice

  const [activeTab, setActiveTab] = useState<TabID>(() =>
    deathNotice ? 'death-notice' : 'bulletin',
  )

  const tabGroupID = useId()

  const bulletinURL = latestBulletin?.url || getMediaURL(bulletin?.file)

  const tabSignatures: Record<FreshTabID, string> = {
    mass: JSON.stringify({
      heading: massSchedule.heading,
      note: massSchedule.note,
      entries: massSchedule.entries,
    }),

    bulletin: JSON.stringify({
      heading: bulletin.heading,
      title: bulletin.title,
      summary: bulletin.summary,
      archiveURL: bulletin.archiveURL,
      fileURL: getMediaURL(bulletin.file),
      latestIssueNumber: latestBulletin?.issueNumber,
      latestURL: latestBulletin?.url,
    }),

    news: JSON.stringify({
      heading: quickNews.heading,
      items: quickNews.items,
    }),
  }

  const seenMassSignature = useSeenTabSignature('mass')
  const seenBulletinSignature = useSeenTabSignature('bulletin')
  const seenNewsSignature = useSeenTabSignature('news')

  const freshTabs = new Set<FreshTabID>()

  if (seenMassSignature !== tabSignatures.mass) {
    freshTabs.add('mass')
  }

  if (seenBulletinSignature !== tabSignatures.bulletin) {
    freshTabs.add('bulletin')
  }

  if (seenNewsSignature !== tabSignatures.news) {
    freshTabs.add('news')
  }

  const activeFreshTab: FreshTabID | null =
    activeTab === 'death-notice' ? null : activeTab

  const activeSignature = activeFreshTab
    ? tabSignatures[activeFreshTab]
    : null

  useEffect(() => {
    if (!activeFreshTab || !activeSignature) {
      return
    }

    markTabSeen(activeFreshTab, activeSignature)
  }, [activeFreshTab, activeSignature])

  const tabs: Array<{
    id: TabID
    label: string
  }> = [
      {
        id: 'mass',
        label: massSchedule.heading || 'Mass Schedule',
      },
      {
        id: 'bulletin',
        label: bulletin.heading || 'Weekly Bulletin',
      },
      {
        id: 'news',
        label: quickNews.heading || 'Quick News',
      },
    ]
  if (deathNotice) {
    tabs.push({
      id: 'death-notice',
      label: deathNotice.tabLabel || 'Phân Ưu',
    })
  }

  function getTabID(tab: TabID) {
    return `${tabGroupID}-tab-${tab}`
  }

  function getPanelID(tab: TabID) {
    return `${tabGroupID}-panel-${tab}`
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    let nextIndex: number | null = null

    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % tabs.length
    }

    if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
    }

    if (event.key === 'Home') {
      nextIndex = 0
    }

    if (event.key === 'End') {
      nextIndex = tabs.length - 1
    }

    if (nextIndex === null) {
      return
    }

    event.preventDefault()

    const nextTab = tabs[nextIndex]
    setActiveTab(nextTab.id)

    requestAnimationFrame(() => {
      document.getElementById(getTabID(nextTab.id))?.focus()
    })
  }

  return (
    <div className="h-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div
        role="tablist"
        aria-label="Parish information"
        className={`grid border-b border-border bg-muted/50 ${tabs.length === 4 ? 'sm:grid-cols-4' : 'sm:grid-cols-3'}`}
      >
        {tabs.map((tab, index) => {
          const selected = activeTab === tab.id

          return (
            <button
              key={tab.id}
              id={getTabID(tab.id)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={getPanelID(tab.id)}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={[
                'relative min-h-12 cursor-pointer px-2 py-2 text-sm font-semibold transition sm:min-h-14 sm:px-4 sm:py-4',
                'focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                selected
                  ? 'bg-card text-primary'
                  : 'text-muted-foreground hover:bg-card/60 hover:text-foreground',
              ].join(' ')}
            >
              <span className="inline-flex items-center justify-center gap-1.5 sm:gap-2">
                <span>{tab.label}</span>

                {tab.id !== 'death-notice' && freshTabs.has(tab.id) && !selected ? (
                  <span
                    className={[
                      'inline-flex min-w-5 items-center justify-center rounded-full',
                      'bg-primary px-1.5 py-0.5 text-[9px] font-extrabold leading-none',
                      'tracking-[0.08em] text-primary-foreground shadow-sm',
                      'motion-safe:animate-[pulse_1.2s_ease-out_2]',
                    ].join(' ')}
                  >
                    NEW
                  </span>
                ) : null}
              </span>

              {selected ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-primary"
                />
              ) : null}
            </button>
          )
        })}
      </div>

      <div className="min-h-[390px] p-3 sm:p-8 lg:min-h-[620px] lg:p-10">
        <div
          id={getPanelID('mass')}
          role="tabpanel"
          aria-labelledby={getTabID('mass')}
          hidden={activeTab !== 'mass'}
          tabIndex={0}
        >
          <MassSchedulePanel data={massSchedule} />
        </div>

        <div
          id={getPanelID('bulletin')}
          role="tabpanel"
          aria-labelledby={getTabID('bulletin')}
          hidden={activeTab !== 'bulletin'}
          tabIndex={0}
        >
          <BulletinPanel
            data={bulletin}
            bulletinURL={bulletinURL}
            issueNumber={latestBulletin?.issueNumber}
          />
        </div>

        <div
          id={getPanelID('news')}
          role="tabpanel"
          aria-labelledby={getTabID('news')}
          hidden={activeTab !== 'news'}
          tabIndex={0}
        >
          <QuickNewsPanel data={quickNews} />
        </div>

        {deathNotice ? (
          <div
            id={getPanelID('death-notice')}
            role="tabpanel"
            aria-labelledby={getTabID('death-notice')}
            hidden={activeTab !== 'death-notice'}
            tabIndex={0}
          >
            <DeathNoticePanel data={deathNotice} />
          </div>
        ) : null}
      </div>
    </div>
  )
}

function DeathNoticePanel({ data }: { data: DeathNoticeData }) {
  const pdfURL = getUploadedMediaURL(data.pdf)

  const imageURL =
    data.image && typeof data.image === 'object'
      ? data.image.url ?? null
      : null

  const hasImage = Boolean(imageURL)
  const hasPDF = Boolean(pdfURL)

  return (
    <article aria-label={data.heading || data.tabLabel || 'Death notice'}>
      <div className="mx-auto max-w-3xl text-center">
        <EditorialEyebrow align="center">{data.eyebrow || 'In Memoriam'}</EditorialEyebrow>

        {data.heading ? (
          <EditorialHeading as="h3" align="center" className="mt-4" size="sm">
            {data.heading}
          </EditorialHeading>
        ) : null}

        {data.body ? (
          <p className="mx-auto mt-6 max-w-2xl whitespace-pre-line text-pretty leading-8 text-muted-foreground">
            {data.body}
          </p>
        ) : null}

        {data.link?.label && data.link?.url ? (
          <Link
            href={data.link.url}
            className="mt-7 inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {data.link.label}
          </Link>
        ) : null}
      </div>

      {hasImage && data.image && typeof data.image === 'object' ? (
        <div className="mt-8">
          <MediaComponent
            resource={data.image}
            className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-border bg-muted/20 shadow-sm"
            imgClassName="h-auto w-full object-contain"
            size="(max-width: 768px) 100vw, 768px"
          />

          <div className="mt-5">
            <a
              href={hasPDF ? pdfURL! : imageURL!}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-primary/20 px-5 py-3 text-sm font-semibold text-primary transition hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              target="_blank"
              rel="noreferrer"
            >
              {hasPDF ? 'Open PDF' : 'Open Image'}
            </a>
          </div>
        </div>
      ) : hasPDF ? (
        <div className="mt-8">
          <div className="overflow-hidden rounded-2xl border border-border bg-muted/20 shadow-sm">
            <iframe
              src={`${pdfURL}#view=FitH&toolbar=1&navpanes=0`}
              title={`${data.heading || 'Death notice'} PDF`}
              loading="lazy"
              className="h-[520px] w-full sm:h-[680px] lg:h-[780px]"
            />
          </div>

          <a
            href={pdfURL!}
            className="mt-5 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-primary/20 px-5 py-3 text-sm font-semibold text-primary transition hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            target="_blank"
            rel="noreferrer"
          >
            Open PDF
          </a>
        </div>
      ) : null}
    </article>
  )
}

function MassSchedulePanel({ data }: { data: MassScheduleData }) {
  const entries = data?.entries ?? []

  return (
    <div>
      <div>
        <EditorialEyebrow className="text-sm">Worship With Us</EditorialEyebrow>

        <EditorialHeading as="h3" className="mt-3" size="sm">
          {data?.heading || 'Mass Schedule / Giờ Lễ'}
        </EditorialHeading>

        {data?.note ? (
          <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">{data?.note}</p>
        ) : null}
      </div>

      {entries.length > 0 ? (
        <div className="mt-8 divide-y divide-border">
          {entries.map((entry, entryIndex) => (
            <div
              key={entry.id ?? `${entry.day}-${entryIndex}`}
              className="grid gap-3 py-5 first:pt-0 sm:grid-cols-[minmax(150px,0.6fr)_minmax(0,1fr)] sm:gap-8"
            >
              <h4 className="font-semibold text-foreground">{entry.day}</h4>

              <div className="space-y-2">
                {(entry.times ?? []).map((item, timeIndex) => (
                  <div
                    key={item.id ?? `${item.time}-${timeIndex}`}
                    className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"
                  >
                    <span className="font-serif text-xl font-semibold text-primary">
                      {item.time}
                    </span>

                    {item.language ? (
                      <span className="text-sm text-muted-foreground">{item.language}</span>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState message="Mass times will be posted soon." />
      )}
    </div>
  )
}

type BulletinPanelProps = {
  data?: BulletinData | null
  bulletinURL?: string | null
  issueNumber?: number
}

function BulletinPanel({ data, bulletinURL, issueNumber }: BulletinPanelProps) {
  const title = issueNumber
    ? `Parish Bulletin ${issueNumber}`
    : (data?.title ?? 'Latest Parish Bulletin')
  const summary = data?.summary
  const bulletinsURL = data?.archiveURL || '/bulletins'
  const configuredLabel = data?.archiveLabel?.trim()
  const bulletinsLabel =
    !configuredLabel || configuredLabel === 'View All Bulletins'
      ? 'View Bulletins'
      : configuredLabel

  return (
    <section aria-label="Weekly bulletin">
      {summary ? <p className="max-w-2xl leading-7 text-muted-foreground">{summary}</p> : null}

      {bulletinURL ? (
        <>
          <div
            className={`${summary ? 'mt-7 ' : ''}overflow-hidden rounded-2xl border border-border bg-muted/20 shadow-sm`}
          >
            <iframe
              src={`${bulletinURL}#view=FitH&toolbar=1&navpanes=0`}
              title={title}
              loading="lazy"
              className="h-[900px] w-full sm:h-[1080px] lg:h-[1180px]"
            />
          </div>

          <div className="mt-5">
            <a
              href={bulletinsURL}
              className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              {bulletinsLabel}
            </a>
          </div>
        </>
      ) : (
        <p
          className={`${summary ? 'mt-7 ' : ''}rounded-2xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground`}
        >
          The latest parish bulletin will be available soon.
        </p>
      )}
    </section>
  )
}

function QuickNewsPanel({ data }: { data: QuickNewsData }) {
  const items = data?.items ?? []

  return (
    <div>
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
        Parish Updates
      </p>

      <h3 className="mt-3 font-serif text-2xl font-semibold text-foreground sm:text-3xl">
        {data?.heading || 'Quick News'}
      </h3>

      {items.length > 0 ? (
        <div className="mt-7 divide-y divide-border">
          {items.map((item, index) => {
            const itemDate = formatDate(item.date)

            return (
              <article key={item.id ?? `${item.title}-${index}`} className="py-5 first:pt-0">
                {itemDate ? (
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                    {itemDate}
                  </p>
                ) : null}

                <h4 className="mt-2 font-serif text-xl font-semibold text-foreground">
                  {item.title}
                </h4>

                {item.summary ? (
                  <p className="mt-2 max-w-3xl leading-7 text-muted-foreground">{item.summary}</p>
                ) : null}

                {item.link?.label && item.link?.url ? (
                  <Link
                    href={item.link.url}
                    className="mt-3 inline-flex font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {item.link.label}
                  </Link>
                ) : null}
              </article>
            )
          })}
        </div>
      ) : (
        <EmptyState message="There are no new parish announcements." />
      )}
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="mt-8 rounded-xl border border-dashed border-border bg-muted/40 px-6 py-10 text-center">
      <p className="text-muted-foreground">{message}</p>
    </div>
  )
}
