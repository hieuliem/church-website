import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Clock3,
  FileText,
  MapPin,
  Music2,
} from 'lucide-react'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { getUpcomingCalendar } from '@/features/calendar'
import { getReadingReferenceHref } from '@/features/calendar/lib/readingReference'
import type { LiturgicalDay, ParishEvent } from '@/payload-types'
import { SiteContainer } from '@/shared/components'

export const metadata: Metadata = {
  title: 'Liturgical & Parish Calendar | Chứng Nhân',
  description:
    'Prepare for the liturgy and follow the prayer, service, formation, and community life of Vietnamese Martyrs Church.',
}

export const dynamic = 'force-dynamic'

const colorThemes: Record<LiturgicalDay['color'], { dot: string; border: string; wash: string }> = {
  green: { dot: 'bg-emerald-700', border: 'border-emerald-700/30', wash: 'bg-emerald-50' },
  white: { dot: 'bg-stone-300', border: 'border-stone-300', wash: 'bg-stone-50' },
  red: { dot: 'bg-red-700', border: 'border-red-700/30', wash: 'bg-red-50' },
  violet: { dot: 'bg-violet-700', border: 'border-violet-700/30', wash: 'bg-violet-50' },
  rose: { dot: 'bg-rose-500', border: 'border-rose-500/30', wash: 'bg-rose-50' },
  gold: { dot: 'bg-amber-500', border: 'border-amber-500/35', wash: 'bg-amber-50' },
}

const seasonLabels: Record<LiturgicalDay['season'], string> = {
  advent: 'Mùa Vọng',
  christmas: 'Mùa Giáng Sinh',
  'ordinary-time': 'Mùa Thường Niên',
  lent: 'Mùa Chay',
  'holy-week': 'Tuần Thánh',
  easter: 'Mùa Phục Sinh',
}

const categoryLabels: Record<ParishEvent['category'], string> = {
  worship: 'Worship & Prayer',
  formation: 'Faith Formation',
  ministry: 'Ministry Gathering',
  community: 'Community Life',
  service: 'Service & Outreach',
}

const songMomentLabels: Record<
  NonNullable<NonNullable<LiturgicalDay['parishSongSet']>[number]['moment']>,
  string
> = {
  entrance: 'Nhập lễ',
  'responsorial-psalm': 'Đáp ca',
  offertory: 'Dâng lễ',
  communion: 'Hiệp lễ',
  recessional: 'Kết lễ',
}

function formatCompactDate(date: Date) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'America/New_York',
  }).format(date)
}

function getUSCCBReadingsURL(dateKey: string) {
  const match = dateKey.match(/^(\d{4})-(\d{2})-(\d{2})$/)

  if (!match) {
    return 'https://bible.usccb.org/readings/calendar'
  }

  const [, year, month, day] = match

  return `https://bible.usccb.org/bible/readings/${month}${day}${year.slice(-2)}.cfm`
}

function formatEventTime(event: ParishEvent) {
  if (event.allDay) {
    return 'All day'
  }

  const start = new Date(event.startAt)

  if (Number.isNaN(start.getTime())) {
    return null
  }

  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
  }).format(start)
}

export default async function CalendarPage() {
  const groups = await getUpcomingCalendar()

  return (
    <main>
      <section
        aria-labelledby="calendar-page-heading"
        className="relative isolate overflow-hidden bg-primary py-20 text-primary-foreground sm:py-24 lg:py-32"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_20%_12%,rgba(218,179,93,0.2),transparent_30%),linear-gradient(125deg,transparent_38%,rgba(0,0,0,0.22))]"
        />
        <SiteContainer className="relative">
          <div className="max-w-4xl">
            <EditorialEyebrow tone="inverse">Prayer & Parish Life</EditorialEyebrow>
            <EditorialHeading
              as="h1"
              id="calendar-page-heading"
              balance={false}
              className="mt-5 max-w-[14ch] text-pretty [overflow-wrap:anywhere]"
              size="display"
              tone="inverse"
            >
              Liturgical & Parish Calendar
            </EditorialHeading>
            <SectionDivider className="mt-8" ornament variant="celebration" />
            <p className="mt-8 max-w-2xl text-pretty text-lg leading-8 text-white/75 sm:text-xl sm:leading-9">
              Prepare the prayer of the Church and follow the gatherings, formation, and service
              that shape our life together.
            </p>
          </div>
        </SiteContainer>
      </section>

      <section aria-labelledby="calendar-agenda-heading" className="py-20 sm:py-24 lg:py-32">
        <SiteContainer>
          <div className="mx-auto max-w-3xl text-center">
            <EditorialEyebrow align="center">The Year Before Us</EditorialEyebrow>
            <EditorialHeading
              as="h2"
              id="calendar-agenda-heading"
              align="center"
              balance={false}
              className="mt-4 text-pretty [overflow-wrap:anywhere]"
              size="xl"
            >
              Worship and parish life, held together.
            </EditorialHeading>
            <SectionDivider align="center" className="mt-7" width="sm" />
            <p className="mt-8 text-pretty text-lg leading-8 text-muted-foreground">
              Liturgical resources serve lectors, musicians, and coordinators. Parish activities
              invite the whole community to gather, learn, and serve.
            </p>
          </div>

          {groups.length > 0 ? (
            <div className="mx-auto mt-14 max-w-5xl space-y-5 lg:mt-16">
              {groups.map((group) => {
                const theme = group.liturgy ? colorThemes[group.liturgy.color] : null

                return (
                  <details
                    className={`group overflow-hidden rounded-3xl border bg-card shadow-sm ${theme?.border || 'border-border'}`}
                    id={`date-${group.key}`}
                    key={group.key}
                  >
                    <summary
                      className={`flex cursor-pointer list-none items-center justify-between gap-4 border-b border-transparent px-6 py-5 transition-[filter] hover:brightness-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/45 group-open:border-border/70 sm:px-8 [&::-webkit-details-marker]:hidden ${theme?.wash || 'bg-muted/25'}`}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-4">
                        {theme ? (
                          <span
                            aria-label={`${group.liturgy?.color} liturgical color`}
                            className={`h-3 w-3 shrink-0 rounded-full ring-4 ring-white ${theme.dot}`}
                          />
                        ) : (
                          <CalendarDays
                            aria-hidden="true"
                            className="h-5 w-5 shrink-0 text-primary"
                            strokeWidth={1.6}
                          />
                        )}

                        <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-4 gap-y-2">
                          <h3 className="text-pretty font-serif text-xl font-semibold leading-snug text-foreground sm:text-2xl">
                            {group.liturgy?.titleVietnamese ?? 'Parish Activities'}
                          </h3>
                          <time
                            className="shrink-0 rounded-full border border-primary/15 bg-white/70 px-3 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-primary shadow-sm"
                            dateTime={group.key}
                          >
                            {formatCompactDate(group.date)}
                          </time>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        {group.liturgy ? (
                          <p className="hidden text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground md:block">
                            {seasonLabels[group.liturgy.season]}
                            {group.liturgy.sundayCycle
                              ? ` · Year ${group.liturgy.sundayCycle.toUpperCase()}`
                              : ''}
                          </p>
                        ) : null}
                        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-primary/15 bg-white/60 text-primary shadow-sm">
                          <ChevronDown
                            aria-hidden="true"
                            className="h-4 w-4 transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none"
                            strokeWidth={1.7}
                          />
                        </span>
                      </div>
                    </summary>

                    <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(300px,0.95fr)]">
                      <div className="p-6 sm:p-8">
                        {group.liturgy ? (
                          <>
                            <EditorialEyebrow>Prepare the Liturgy</EditorialEyebrow>
                            {group.liturgy.titleEnglish ? (
                              <EditorialHeading
                                as="h4"
                                balance={false}
                                className="mt-3 text-pretty italic"
                                size="sm"
                              >
                                {group.liturgy.titleEnglish}
                              </EditorialHeading>
                            ) : null}
                            {group.liturgy.preparationNotes ? (
                              <p className="mt-5 max-w-xl leading-7 text-muted-foreground">
                                {group.liturgy.preparationNotes}
                              </p>
                            ) : null}

                            <div className="mt-7 flex flex-wrap gap-3">
                              <a
                                href={getReadingReferenceHref(group.liturgy)}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                              >
                                <BookOpen
                                  aria-hidden="true"
                                  className="h-4 w-4"
                                  strokeWidth={1.6}
                                />
                                Vietnamese Readings
                                <ArrowUpRight
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5"
                                  strokeWidth={1.7}
                                />
                              </a>
                              <a
                                href={getUSCCBReadingsURL(group.key)}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                              >
                                <BookOpen
                                  aria-hidden="true"
                                  className="h-4 w-4"
                                  strokeWidth={1.6}
                                />
                                English Readings
                                <ArrowUpRight
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5"
                                  strokeWidth={1.7}
                                />
                              </a>
                              {group.liturgy.parishSongSetPDFURL ? (
                                <a
                                  href={group.liturgy.parishSongSetPDFURL}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                >
                                  <FileText
                                    aria-hidden="true"
                                    className="h-4 w-4"
                                    strokeWidth={1.6}
                                  />
                                  Parish Songbook PDF
                                  <ArrowUpRight
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5"
                                    strokeWidth={1.7}
                                  />
                                </a>
                              ) : null}
                              {group.liturgy.suggestedSongsURL ? (
                                <a
                                  href={group.liturgy.suggestedSongsURL}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                >
                                  <Music2
                                    aria-hidden="true"
                                    className="h-4 w-4"
                                    strokeWidth={1.6}
                                  />
                                  Suggested Songs
                                  <ArrowUpRight
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5"
                                    strokeWidth={1.7}
                                  />
                                </a>
                              ) : null}
                            </div>

                            {group.liturgy.parishSongSet?.length ? (
                              <div className="mt-8 rounded-2xl border border-primary/10 bg-primary/[0.035] p-5 sm:p-6">
                                <div className="flex items-center gap-2 text-primary">
                                  <Music2
                                    aria-hidden="true"
                                    className="h-4 w-4"
                                    strokeWidth={1.6}
                                  />
                                  <p className="text-xs font-bold uppercase tracking-[0.16em]">
                                    Our Parish Song Set
                                  </p>
                                </div>
                                <ol className="mt-4 divide-y divide-primary/10">
                                  {group.liturgy.parishSongSet.map((song) => (
                                    <li
                                      className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4"
                                      key={song.id ?? `${song.moment}-${song.title}`}
                                    >
                                      <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary/70">
                                        {songMomentLabels[song.moment]}
                                      </span>
                                      <span className="font-serif text-lg font-semibold leading-snug text-foreground">
                                        {song.title}
                                      </span>
                                    </li>
                                  ))}
                                </ol>
                              </div>
                            ) : null}
                          </>
                        ) : (
                          <div className="flex h-full min-h-36 items-center">
                            <div>
                              <EditorialEyebrow>Parish Life</EditorialEyebrow>
                              <p className="mt-4 max-w-lg font-serif text-2xl font-semibold leading-snug text-foreground">
                                A day to gather, learn, and serve together.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="border-t border-border bg-muted/20 p-6 sm:p-8 lg:border-l lg:border-t-0">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                          Parish Activities
                        </p>
                        {group.events.length > 0 ? (
                          <div className="mt-5 divide-y divide-border">
                            {group.events.map((event) => {
                              const eventTime = formatEventTime(event)

                              return (
                                <div className="py-5 first:pt-0 last:pb-0" key={event.id}>
                                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                                    {categoryLabels[event.category]}
                                  </p>
                                  <h4 className="mt-2 font-serif text-xl font-semibold text-foreground">
                                    {event.title}
                                  </h4>
                                  {event.summary ? (
                                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                      {event.summary}
                                    </p>
                                  ) : null}
                                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                                    {eventTime ? (
                                      <span className="inline-flex items-center gap-1.5">
                                        <Clock3
                                          aria-hidden="true"
                                          className="h-4 w-4"
                                          strokeWidth={1.5}
                                        />
                                        {eventTime}
                                      </span>
                                    ) : null}
                                    {event.location ? (
                                      <span className="inline-flex items-center gap-1.5">
                                        <MapPin
                                          aria-hidden="true"
                                          className="h-4 w-4"
                                          strokeWidth={1.5}
                                        />
                                        {event.location}
                                      </span>
                                    ) : null}
                                  </div>
                                  {event.registrationURL ? (
                                    <a
                                      href={event.registrationURL}
                                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
                                    >
                                      Event Details
                                      <ArrowUpRight
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5"
                                        strokeWidth={1.7}
                                      />
                                    </a>
                                  ) : null}
                                </div>
                              )
                            })}
                          </div>
                        ) : (
                          <p className="mt-5 leading-7 text-muted-foreground">
                            Parish activities for this celebration will appear here as they are
                            announced.
                          </p>
                        )}
                      </div>
                    </div>
                  </details>
                )
              })}
            </div>
          ) : (
            <div className="mx-auto mt-14 max-w-3xl rounded-3xl border border-dashed border-border bg-muted/25 px-7 py-16 text-center sm:px-12">
              <CalendarDays
                aria-hidden="true"
                className="mx-auto h-9 w-9 text-primary"
                strokeWidth={1.4}
              />
              <EditorialHeading
                as="h3"
                align="center"
                balance={false}
                className="mt-5 text-pretty [overflow-wrap:anywhere]"
                size="sm"
              >
                The calendar is being prepared.
              </EditorialHeading>
              <p className="mx-auto mt-4 max-w-xl leading-7 text-muted-foreground">
                Sundays, solemnities, Vietnamese liturgical resources, and parish activities will
                appear here as the ministry team publishes them.
              </p>
              <Link
                href="/contact"
                className="mt-8 inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
              >
                Contact the Parish
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.7} />
              </Link>
            </div>
          )}
        </SiteContainer>
      </section>
    </main>
  )
}
