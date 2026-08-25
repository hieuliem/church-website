import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Clock3,
  MapPin,
  School,
} from 'lucide-react'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { CALENDAR_GROUP_LABELS, getEventCalendarGroups } from '@/features/calendar/calendarGroups'
import { getCalendarGroupEvents } from '@/features/calendar'
import { VSLRegistrationForm } from '@/features/school-registration/components/VSLRegistrationForm'
import type { ParishEvent } from '@/payload-types'
import { SiteContainer } from '@/shared/components'
import { getCachedGlobal } from '@/utilities/getGlobals'

import type { MinistryGroup } from '../types'

const SOURCE_CALENDAR_URL =
  'https://docs.google.com/document/d/1EEsRKealj2WMaBKQizBT7TE-6zC8lRUS/edit'

const schoolDetails: Array<{
  Icon: typeof Clock3
  label: string
  value: string
}> = [
  { Icon: Clock3, label: 'Việt Ngữ', value: 'Saturday · 3:30–4:50 PM' },
  { Icon: Clock3, label: 'Giáo Lý', value: 'Saturday · 5:00–6:00 PM' },
  { Icon: MapPin, label: 'Campus', value: '12500 Patterson Ave · Richmond' },
]

function getSchoolYear(reference = new Date()) {
  const easternYear = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      year: 'numeric',
    }).format(reference),
  )
  const easternMonth = Number(
    new Intl.DateTimeFormat('en-US', {
      month: 'numeric',
      timeZone: 'America/New_York',
    }).format(reference),
  )
  const startYear = easternMonth >= 7 ? easternYear : easternYear - 1

  return {
    from: `${startYear}-07-01`,
    label: `${startYear}–${startYear + 1}`,
    to: `${startYear + 1}-06-30`,
  }
}

function getMonthKey(value: string) {
  const date = new Date(value)
  return new Intl.DateTimeFormat('en-CA', {
    month: '2-digit',
    timeZone: 'America/New_York',
    year: 'numeric',
  }).format(date)
}

function formatMonth(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    timeZone: 'America/New_York',
    year: 'numeric',
  }).format(new Date(value))
}

function formatEventDay(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    timeZone: 'America/New_York',
    weekday: 'short',
  }).format(new Date(value))
}

function formatEventTime(event: ParishEvent) {
  if (event.allDay) return 'All day'

  const formatter = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
  })
  const start = formatter.format(new Date(event.startAt))
  const end = event.endAt ? formatter.format(new Date(event.endAt)) : null

  return end ? `${start}–${end}` : start
}

function groupEventsByMonth(events: ParishEvent[]) {
  const groups = new Map<string, ParishEvent[]>()

  for (const event of events) {
    const key = getMonthKey(event.startAt)
    groups.set(key, [...(groups.get(key) ?? []), event])
  }

  return [...groups.entries()]
}

export async function VincentLiemSchoolPage({ group }: { group: MinistryGroup }) {
  const schoolYear = getSchoolYear()
  const [events, pageSettings] = await Promise.all([
    getCalendarGroupEvents('vsl', schoolYear.from, schoolYear.to),
    getCachedGlobal('vsl-school-page')(),
  ])
  const months = groupEventsByMonth(events)
  const registrationEnabled = pageSettings.registrationEnabled !== false

  return (
    <main>
      <section className="relative isolate flex min-h-[270px] max-h-[430px] h-[36svh] items-end overflow-hidden bg-neutral-950 text-white">
        <Image
          src={group.image.url}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-65"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,18,27,0.2),rgba(8,18,27,0.82)),linear-gradient(100deg,rgba(8,18,27,0.58),transparent_72%)]"
        />

        <SiteContainer className="relative w-full pb-10 pt-24 sm:pb-12">
          <Link
            href="/ministries"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-white/75 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Ministries
          </Link>
          <EditorialEyebrow className="mt-5" tone="inverse">
            Weekend Faith & Language Formation
          </EditorialEyebrow>
          <EditorialHeading
            as="h1"
            balance={false}
            className="mt-3 w-full max-w-full text-pretty text-[clamp(1.9rem,9vw,4rem)] leading-[1.05] [overflow-wrap:anywhere]"
            size="display"
            tone="inverse"
          >
            {group.title}
          </EditorialHeading>
          <p className="mt-3 max-w-2xl text-base leading-7 text-white/80 sm:text-lg">
            K–12 Vietnamese language and Catholic catechesis for the next generation.
          </p>
        </SiteContainer>
      </section>

      <section aria-label="School information" className="border-b border-border bg-card">
        <SiteContainer className="grid gap-px bg-border sm:grid-cols-3">
          {schoolDetails.map(({ Icon, label, value }) => (
            <div className="flex items-center gap-4 bg-card px-5 py-5 sm:px-6" key={label}>
              <Icon
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-primary"
                strokeWidth={1.6}
              />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
                  {label}
                </p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{value}</p>
              </div>
            </div>
          ))}
        </SiteContainer>
      </section>

      {registrationEnabled ? (
        <section
          aria-labelledby="vsl-registration-heading"
          className="border-b border-border bg-primary/[0.035] py-16 sm:py-20 lg:py-24"
        >
          <SiteContainer>
            <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-16">
              <div className="lg:sticky lg:top-28">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                  <School aria-hidden="true" className="h-6 w-6" strokeWidth={1.6} />
                </span>
                <EditorialEyebrow className="mt-6">Enrollment 2026–2027</EditorialEyebrow>
                <EditorialHeading
                  as="h2"
                  id="vsl-registration-heading"
                  balance={false}
                  className="mt-4 text-pretty"
                  size="xl"
                >
                  Begin Registration
                </EditorialHeading>
                <SectionDivider className="mt-6" width="sm" />
                <p className="mt-6 text-pretty text-lg leading-8 text-muted-foreground">
                  New families create one lasting household record. Returning families securely
                  review each child, update only what changed, and confirm the new school year.
                </p>
                <div className="mt-7 rounded-xl border border-primary/15 bg-background/70 p-5 text-sm leading-6 text-muted-foreground">
                  Returning access is sent to a verified parent email. Enrollment is confirmed after
                  the school reviews placement, tuition, and any required documents.
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8 lg:p-10">
                <VSLRegistrationForm />
              </div>
            </div>
          </SiteContainer>
        </section>
      ) : null}

      <section aria-labelledby="vsl-calendar-heading" className="py-16 sm:py-20 lg:py-24">
        <SiteContainer>
          <div className="flex flex-col gap-8 border-b border-border pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <EditorialEyebrow>Plan the School Year</EditorialEyebrow>
              <EditorialHeading
                as="h2"
                id="vsl-calendar-heading"
                balance={false}
                className="mt-4 max-w-full text-pretty [overflow-wrap:anywhere]"
                size="xl"
              >
                School Calendar {schoolYear.label}
              </EditorialHeading>
              <SectionDivider className="mt-6" width="sm" />
              <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
                Class days, breaks, sacramental celebrations, and shared ministry activities in one
                coordinated calendar.
              </p>
            </div>

            <a
              href={SOURCE_CALENDAR_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-primary/20 px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Original School Calendar
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>

          {months.length ? (
            <div className="mt-10 space-y-4">
              {months.map(([month, monthEvents], index) => (
                <details
                  className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
                  key={month}
                  open={index === 0}
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-muted/30 px-5 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/45 sm:px-7 [&::-webkit-details-marker]:hidden">
                    <span className="flex min-w-0 items-center gap-3">
                      <CalendarDays
                        aria-hidden="true"
                        className="h-5 w-5 shrink-0 text-primary"
                        strokeWidth={1.6}
                      />
                      <span className="font-serif text-xl font-semibold text-foreground sm:text-2xl">
                        {formatMonth(monthEvents[0].startAt)}
                      </span>
                      <span className="rounded-full bg-primary/8 px-2.5 py-1 text-xs font-bold text-primary">
                        {monthEvents.length} {monthEvents.length === 1 ? 'date' : 'dates'}
                      </span>
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0 text-primary transition-transform group-open:rotate-180 motion-reduce:transition-none"
                      strokeWidth={1.6}
                    />
                  </summary>

                  <div className="divide-y divide-border">
                    {monthEvents.map((event) => (
                      <article
                        className="grid gap-4 px-5 py-5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:px-7"
                        key={event.id}
                      >
                        <div>
                          <time className="font-semibold text-foreground" dateTime={event.startAt}>
                            {formatEventDay(event.startAt)}
                          </time>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {formatEventTime(event)}
                          </p>
                        </div>

                        <div>
                          <h3 className="font-serif text-xl font-semibold leading-snug text-foreground">
                            {event.title}
                          </h3>
                          {event.summary ? (
                            <p className="mt-2 whitespace-pre-line leading-7 text-muted-foreground">
                              {event.summary}
                            </p>
                          ) : null}
                          <div className="mt-3 flex flex-wrap gap-2">
                            {getEventCalendarGroups(event).map((calendar) => (
                              <span
                                className="rounded-full border border-primary/15 bg-primary/[0.035] px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.1em] text-primary"
                                key={calendar}
                              >
                                {CALENDAR_GROUP_LABELS[calendar]}
                              </span>
                            ))}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-2xl border border-dashed border-primary/25 bg-primary/[0.025] p-8 text-center">
              <p className="font-serif text-xl font-semibold text-foreground">
                The school calendar is being prepared.
              </p>
              <p className="mt-2 text-muted-foreground">Published VSL dates will appear here.</p>
            </div>
          )}
        </SiteContainer>
      </section>
    </main>
  )
}
