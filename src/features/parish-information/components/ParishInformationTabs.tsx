'use client'

import Link from 'next/link'
import { useId, useState } from 'react'

import type { Homepage, Media } from '@/payload-types'

type ParishInformationData = NonNullable<
    Homepage['parishInformation']
>

type MassScheduleData = NonNullable<
    ParishInformationData['massSchedule']
>

type BulletinData = NonNullable<
    ParishInformationData['bulletin']
>

type QuickNewsData = NonNullable<
    ParishInformationData['quickNews']
>

type TabID = 'mass' | 'bulletin' | 'news'

type ParishInformationTabsProps = {
    data: ParishInformationData
}

function getMediaURL(
    file: BulletinData['file'],
): string | null {
    if (!file || typeof file === 'string' || typeof file === 'number') {
        return null
    }

    return (file as Media).url ?? null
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

export function ParishInformationTabs({
    data,
}: ParishInformationTabsProps) {
    const [activeTab, setActiveTab] = useState<TabID>('mass')
    const tabGroupID = useId()

    const massSchedule: MassScheduleData =
        data.massSchedule ?? {}

    const bulletin: BulletinData =
        data.bulletin ?? {}

    const quickNews: QuickNewsData =
        data.quickNews ?? {}

    const bulletinURL = getMediaURL(bulletin?.file)
    const bulletinDate = formatDate(bulletin?.issueDate)

    const tabs: Array<{
        id: TabID
        label: string
    }> = [
            {
                id: 'mass',
                label: massSchedule?.heading || 'Mass Schedule',
            },
            {
                id: 'bulletin',
                label: bulletin?.heading || 'Weekly Bulletin',
            },
            {
                id: 'news',
                label: quickNews?.heading || 'Quick News',
            },
        ]

    function getTabID(tab: TabID) {
        return `${tabGroupID}-tab-${tab}`
    }

    function getPanelID(tab: TabID) {
        return `${tabGroupID}-panel-${tab}`
    }

    function handleKeyDown(
        event: React.KeyboardEvent<HTMLButtonElement>,
        currentIndex: number,
    ) {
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
                className="grid border-b border-border bg-muted/50 sm:grid-cols-3"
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
                                'relative min-h-14 px-4 py-4 text-sm font-semibold transition',
                                'focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                                selected
                                    ? 'bg-card text-primary'
                                    : 'text-muted-foreground hover:bg-card/60 hover:text-foreground',
                            ].join(' ')}
                        >
                            {tab.label}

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

            <div className="min-h-[390px] p-6 sm:p-8 lg:min-h-[620px] lg:p-10">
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
                        bulletinDate={bulletinDate}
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
            </div>
        </div>
    )
}

function MassSchedulePanel({
    data,
}: {
    data: MassScheduleData
}) {
    const entries = data?.entries ?? []

    return (
        <div>
            <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
                    Worship With Us
                </p>

                <h3 className="mt-3 font-serif text-2xl font-semibold text-foreground sm:text-3xl">
                    {data?.heading || 'Mass Schedule / Giờ Lễ'}
                </h3>

                {data?.note ? (
                    <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
                        {data?.note}
                    </p>
                ) : null}
            </div>

            {entries.length > 0 ? (
                <div className="mt-8 divide-y divide-border">
                    {entries.map((entry, entryIndex) => (
                        <div
                            key={entry.id ?? `${entry.day}-${entryIndex}`}
                            className="grid gap-3 py-5 first:pt-0 sm:grid-cols-[minmax(150px,0.6fr)_minmax(0,1fr)] sm:gap-8"
                        >
                            <h4 className="font-semibold text-foreground">
                                {entry.day}
                            </h4>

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
                                            <span className="text-sm text-muted-foreground">
                                                {item.language}
                                            </span>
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

function BulletinPanel({
    data,
    bulletinURL,
    bulletinDate,
}: {
    data: BulletinData
    bulletinURL: string | null
    bulletinDate: string | null
}) {
    return (
        <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
                This Week
            </p>

            <h3 className="mt-3 font-serif text-2xl font-semibold text-foreground sm:text-3xl">
                {data?.title || 'Latest Parish Bulletin'}
            </h3>

            {bulletinDate ? (
                <p className="mt-2 text-sm font-medium text-muted-foreground">
                    {bulletinDate}
                </p>
            ) : null}

            {data?.summary ? (
                <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
                    {data.summary}
                </p>
            ) : (
                <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
                    Read this week&apos;s parish announcements, liturgical
                    information, and upcoming events.
                </p>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                {bulletinURL ? (
                    <a
                        href={bulletinURL}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-12 items-center justify-center rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                        {data?.buttonLabel || 'View Bulletin'}
                    </a>
                ) : (
                    <span className="inline-flex min-h-12 cursor-not-allowed items-center justify-center rounded-md bg-muted px-6 py-3 text-sm font-semibold text-muted-foreground">
                        Bulletin Coming Soon
                    </span>
                )}

                {data?.archiveURL && data.archiveLabel ? (
                    <Link
                        href={data.archiveURL}
                        className="inline-flex min-h-12 items-center justify-center rounded-md border border-border bg-background px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                        {data.archiveLabel}
                    </Link>
                ) : null}
            </div>
        </div>
    )
}

function QuickNewsPanel({
    data,
}: {
    data: QuickNewsData
}) {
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
                            <article
                                key={item.id ?? `${item.title}-${index}`}
                                className="py-5 first:pt-0"
                            >
                                {itemDate ? (
                                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                                        {itemDate}
                                    </p>
                                ) : null}

                                <h4 className="mt-2 font-serif text-xl font-semibold text-foreground">
                                    {item.title}
                                </h4>

                                {item.summary ? (
                                    <p className="mt-2 max-w-3xl leading-7 text-muted-foreground">
                                        {item.summary}
                                    </p>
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