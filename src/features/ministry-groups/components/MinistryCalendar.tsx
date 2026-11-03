'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowUpRight, BookOpen, CalendarDays, ChevronLeft, ChevronRight, Clock3, FileText, MapPin, Music2 } from 'lucide-react'

import { getSongMomentId, getSongMomentLabel } from '@/features/calendar/lib/songMoment'
import { getReadingCelebrationKey, getReadingCycle } from '@/features/calendar/lib/readingReference'
import { useSiteOrigin } from '@/providers/SiteOrigin'
import { currentHostHref } from '@/utilities/currentHostHref'
import type { CalendarHymnSet, LiturgicalDay, ParishEvent, ReadingReference } from '@/payload-types'

const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const colorClasses: Record<LiturgicalDay['color'], { dot: string; border: string; wash: string }> = {
  green: { dot: 'bg-emerald-700', border: 'border-emerald-700/30', wash: 'bg-emerald-50' },
  white: { dot: 'bg-stone-300', border: 'border-stone-300', wash: 'bg-stone-50' },
  red: { dot: 'bg-red-700', border: 'border-red-700/30', wash: 'bg-red-50' },
  violet: { dot: 'bg-violet-700', border: 'border-violet-700/30', wash: 'bg-violet-50' },
  rose: { dot: 'bg-rose-500', border: 'border-rose-500/30', wash: 'bg-rose-50' },
  gold: { dot: 'bg-amber-500', border: 'border-amber-500/35', wash: 'bg-amber-50' },
}

function eventDateKey(value: string) {
  return new Intl.DateTimeFormat('en-CA', {
    day: '2-digit', month: '2-digit', timeZone: 'America/New_York', year: 'numeric',
  }).format(new Date(value))
}

function adjacentMonth(year: number, monthIndex: number, offset: number) {
  const date = new Date(Date.UTC(year, monthIndex + offset, 1))
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
}

function longDate(key: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(`${key}T12:00:00Z`))
}

function eventTime(event: ParishEvent) {
  if (event.allDay) return 'All day'
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York',
  }).format(new Date(event.startAt))
}

function kpvReadingsURL(key: string) {
  return `https://kpv.vn/liturgy/mass-readings?date=${encodeURIComponent(key)}&mass=primary`
}

function usccbReadingsURL(key: string) {
  const [year, month, day] = key.split('-')
  return `https://bible.usccb.org/bible/readings/${month}${day}${year.slice(-2)}.cfm`
}

type Props = {
  events: ParishEvent[]
  calendarHymnSets: CalendarHymnSet[]
  liturgicalDays: LiturgicalDay[]
  ministrySlug: string
  month: string
  readingReferences: ReadingReference[]
  isSubdomain?: boolean
}

export function MinistryCalendar({ events, calendarHymnSets, liturgicalDays, ministrySlug, month, readingReferences, isSubdomain = false }: Props) {
  const siteURL = useSiteOrigin()
  const [year, monthNumber] = month.split('-').map(Number)
  const monthIndex = monthNumber - 1
  const firstWeekday = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay()
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate()
  const cells = Array.from({ length: firstWeekday + daysInMonth }, (_, index) =>
    index < firstWeekday ? null : index - firstWeekday + 1,
  )
  const eventsByDay = useMemo(() => {
    const result = new Map<string, ParishEvent[]>()
    for (const event of events) {
      const key = eventDateKey(event.startAt)
      result.set(key, [...(result.get(key) ?? []), event])
    }
    return result
  }, [events])
  const liturgyByDay = useMemo(
    () => new Map(liturgicalDays.map((day) => [day.date.slice(0, 10), day])),
    [liturgicalDays],
  )
  const hymnSetByDay = useMemo(
    () =>
      new Map(
        calendarHymnSets.flatMap((hymnSet) =>
          typeof hymnSet.liturgicalDay === 'object'
            ? [[hymnSet.liturgicalDay.date.slice(0, 10), hymnSet] as const]
            : [],
        ),
      ),
    [calendarHymnSets],
  )
  const todayKey = eventDateKey(new Date().toISOString())
  const firstPublishedKey = [...new Set([...eventsByDay.keys(), ...liturgyByDay.keys()])]
    .filter((key) => key.startsWith(month))
    .sort()[0]
  const defaultKey = todayKey.startsWith(month)
    ? todayKey
    : firstPublishedKey ?? `${month}-01`
  const [selectedKey, setSelectedKey] = useState(defaultKey)
  const selectedEvents = eventsByDay.get(selectedKey) ?? []
  const selectedLiturgy = liturgyByDay.get(selectedKey)
  const selectedHymnSet = hymnSetByDay.get(selectedKey)
  const selectedSongs =
    selectedHymnSet?.songSet?.filter(
      (song) => song.hymn && typeof song.hymn === 'object',
    ) ?? []
  const selectedReadingReference = selectedLiturgy
    ? readingReferences.find((reference) => reference.identityKey === `${getReadingCelebrationKey(selectedLiturgy)}:${getReadingCycle(selectedLiturgy)}`)
    : null
  const readings = selectedReadingReference
    ? [
        { citations: selectedReadingReference.reading1, label: 'Bài đọc I' },
        { citations: selectedReadingReference.psalm, label: 'Đáp ca' },
        { citations: selectedReadingReference.reading2, label: 'Bài đọc II' },
        { citations: selectedReadingReference.gospel, label: 'Tin Mừng' },
      ].filter((reading) => reading.citations?.length)
    : []
  const theme = selectedLiturgy ? colorClasses[selectedLiturgy.color] : null
  const monthLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long', timeZone: 'UTC', year: 'numeric',
  }).format(new Date(Date.UTC(year, monthIndex, 1)))
  const ministryCalendarPath = isSubdomain ? '/' : `/ministries/${ministrySlug}`
  const previousMonthHref = `${ministryCalendarPath}?month=${adjacentMonth(year, monthIndex, -1)}#ministry-calendar`
  const nextMonthHref = `${ministryCalendarPath}?month=${adjacentMonth(year, monthIndex, 1)}#ministry-calendar`
  const monthArrowClass = 'flex h-9 w-9 items-center justify-center rounded-full border border-border text-primary transition hover:bg-muted'

  return (
    <div className="mt-10 grid items-start gap-6 lg:grid-cols-[19rem_minmax(0,1fr)] xl:grid-cols-[21rem_minmax(0,1fr)]">
      <aside className="rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5 lg:sticky lg:top-24" aria-label="Choose a calendar date">
        <div className="flex items-center justify-between gap-3 px-1">
          {isSubdomain ? (
            <a aria-label="Previous month" className={monthArrowClass} href={previousMonthHref}>
              <ChevronLeft className="h-4 w-4" />
            </a>
          ) : (
            <Link aria-label="Previous month" className={monthArrowClass} href={previousMonthHref}>
              <ChevronLeft className="h-4 w-4" />
            </Link>
          )}
          <h3 className="font-serif text-lg font-semibold">{monthLabel}</h3>
          {isSubdomain ? (
            <a aria-label="Next month" className={monthArrowClass} href={nextMonthHref}>
              <ChevronRight className="h-4 w-4" />
            </a>
          ) : (
            <Link aria-label="Next month" className={monthArrowClass} href={nextMonthHref}>
              <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        <div className="mt-5 grid grid-cols-7 text-center">
          {weekdays.map((weekday, index) => <span className="pb-2 text-[0.65rem] font-bold uppercase tracking-[0.08em] text-muted-foreground" key={`${weekday}-${index}`}>{weekday}</span>)}
          {cells.map((day, index) => {
            if (day === null) return <span key={`blank-${index}`} />
            const key = `${month}-${String(day).padStart(2, '0')}`
            const liturgy = liturgyByDay.get(key)
            const hasContent = Boolean(liturgy || eventsByDay.has(key))
            const selected = selectedKey === key
            return (
              <button
                type="button"
                aria-label={`${longDate(key)}${hasContent ? ', events available' : ''}`}
                aria-pressed={selected}
                className={`relative mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${selected ? 'bg-primary font-bold text-primary-foreground shadow-sm' : 'hover:bg-muted'} ${hasContent && !selected ? 'font-bold text-foreground' : ''}`}
                key={key}
                onClick={() => setSelectedKey(key)}
              >
                {day}
                {hasContent ? <span aria-hidden="true" className={`absolute bottom-1 h-1 w-1 rounded-full ${selected ? 'bg-primary-foreground' : liturgy ? colorClasses[liturgy.color].dot : 'bg-accent'}`} /> : null}
              </button>
            )
          })}
        </div>
        <p className="mt-4 border-t border-border pt-4 text-center text-xs leading-5 text-muted-foreground">Dates with a dot have a liturgy or group activity.</p>
        <Link className="mt-2 block text-center text-xs font-semibold text-primary hover:underline" href={currentHostHref('/calendar', siteURL)}>Open full parish calendar</Link>
      </aside>

      <article aria-live="polite" className={`min-w-0 overflow-hidden rounded-3xl border bg-card shadow-sm ${theme?.border ?? 'border-border'}`}>
        <header className={`border-b border-border/70 px-6 py-5 sm:px-8 ${theme?.wash ?? 'bg-muted/25'}`}>
          <div className="flex items-center gap-3">
            {theme ? <span aria-hidden="true" className={`h-3 w-3 rounded-full ring-4 ring-white ${theme.dot}`} /> : <CalendarDays aria-hidden="true" className="h-5 w-5 text-primary" strokeWidth={1.6} />}
            <time className="text-xs font-bold uppercase tracking-[0.13em] text-primary" dateTime={selectedKey}>{longDate(selectedKey)}</time>
          </div>
          <h3 className="mt-3 text-pretty font-serif text-2xl font-semibold leading-snug text-foreground sm:text-3xl">
            {selectedLiturgy?.titleVietnamese ?? (selectedEvents.length ? 'Group Activities' : 'No events scheduled')}
          </h3>
          {selectedLiturgy?.titleEnglish ? <p className="mt-2 font-serif text-lg italic text-muted-foreground">{selectedLiturgy.titleEnglish}</p> : null}
        </header>

        {selectedEvents.length || selectedLiturgy ? (
          <div className="grid xl:grid-cols-[minmax(0,2fr)_minmax(250px,1fr)]">
            <div className="p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Chuẩn bị Phụng vụ</p>
              {selectedLiturgy ? <>
                <p className="mt-4 font-serif text-xl font-semibold text-foreground">{selectedLiturgy.titleVietnamese}</p>
                {selectedLiturgy.preparationNotes ? <p className="mt-3 text-sm leading-6 text-muted-foreground">{selectedLiturgy.preparationNotes}</p> : null}
                <section className="mt-7" aria-labelledby="ministry-daily-readings-heading">
                  <p id="ministry-daily-readings-heading" className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary"><BookOpen aria-hidden="true" className="h-4 w-4" /> Bài đọc trong Thánh Lễ</p>
                  {readings.length ? <ol className="mt-3 divide-y divide-border rounded-2xl border border-border bg-background px-5">{readings.map((reading) => <li className="grid gap-1 py-3.5 sm:grid-cols-[7rem_minmax(0,1fr)]" key={reading.label}><span className="text-xs font-bold uppercase tracking-[0.1em] text-primary/70">{reading.label}</span><span className="font-serif font-semibold text-foreground">{reading.citations!.map((item) => item.citation).join(' · ')}</span></li>)}</ol> : <p className="mt-3 text-sm leading-6 text-muted-foreground">Các trích dẫn sẽ được hiển thị tại đây khi đã được chuẩn bị.</p>}
                </section>
                <div className="mt-6 flex flex-wrap gap-2">
                  <a className="inline-flex min-h-10 items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary/10" href={kpvReadingsURL(selectedKey)} rel="noreferrer" target="_blank"><BookOpen aria-hidden="true" className="h-4 w-4" /> Bài đọc tiếng Việt <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" /></a>
                  <a className="inline-flex min-h-10 items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary/10" href={usccbReadingsURL(selectedKey)} rel="noreferrer" target="_blank"><BookOpen aria-hidden="true" className="h-4 w-4" /> English Readings <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" /></a>
                  {selectedHymnSet?.songbookPDFURL ? <a className="inline-flex min-h-10 items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-sm font-semibold text-primary" href={selectedHymnSet.songbookPDFURL} rel="noreferrer" target="_blank"><FileText aria-hidden="true" className="h-4 w-4" /> Songbook PDF</a> : null}
                </div>
                {selectedLiturgy.suggestedSongsURL ? <div className="mt-7 rounded-2xl border border-border p-5"><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary"><Music2 aria-hidden="true" className="h-4 w-4" /> Thánh ca gợi ý</p><a href={selectedLiturgy.suggestedSongsURL} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">Xem danh sách gợi ý <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" /></a></div> : null}
                {selectedSongs.length ? (
                  <div className="mt-4 rounded-2xl border border-primary/10 bg-primary/[0.035] p-5">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">
                      <Music2 aria-hidden="true" className="h-4 w-4" /> Thánh ca đã chọn
                    </p>
                    <ol className="mt-3 divide-y divide-primary/10">
                      {selectedSongs.map((song) => {
                        const hymn = song.hymn && typeof song.hymn === 'object' ? song.hymn : null
                        const hymnTitle = hymn?.title ?? 'Thánh Ca'
                        const hymnMP3URL = hymn?.mp3URL ?? null
                        const hymnPDFURL = hymn?.pdf && typeof hymn.pdf === 'object' ? hymn.pdf.url : null
                        return (
                          <li
                            className="grid gap-1 py-3 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-x-4"
                            key={song.id ?? `${getSongMomentId(song.moment) ?? 'moment'}-${hymnTitle}`}
                          >
                            <span className="whitespace-nowrap text-xs font-bold uppercase tracking-[0.1em] text-primary/70">
                              {getSongMomentLabel(song.moment) ?? 'Thánh ca'}
                            </span>
                            <span className="flex min-w-0 items-center gap-3 font-serif font-semibold text-foreground">
                              <span className="min-w-0">{hymnTitle}</span>
                              {hymnMP3URL || hymnPDFURL ? (
                                <span className="ml-auto inline-flex shrink-0 items-center gap-3">
                                  {hymnMP3URL ? (
                                    <a
                                      aria-label={`Open MP3 for ${hymnTitle}`}
                                      className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                                      href={hymnMP3URL}
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      <Music2 aria-hidden="true" className="h-4 w-4" /> MP3
                                    </a>
                                  ) : null}
                                  {hymnPDFURL ? (
                                    <a
                                      aria-label={`Open PDF for ${hymnTitle}`}
                                      className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                                      href={hymnPDFURL}
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      <FileText aria-hidden="true" className="h-4 w-4" /> PDF
                                    </a>
                                  ) : null}
                                </span>
                              ) : null}
                            </span>
                          </li>
                        )
                      })}
                    </ol>
                  </div>
                ) : null}
              </> : <p className="mt-4 text-sm leading-6 text-muted-foreground">No liturgical celebration has been published for this date.</p>}
            </div>
            <div className="border-t border-border bg-muted/20 p-6 sm:p-8 xl:border-l xl:border-t-0">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Sự kiện trong ngày</p>
              {selectedEvents.length ? <div className="mt-5 divide-y divide-border">{selectedEvents.map((event) => (
                <div className="py-5 first:pt-0 last:pb-0" key={event.id}>
                  <h4 className="font-serif text-xl font-semibold text-foreground">{event.title}</h4>
                  {event.summary ? <p className="mt-2 text-sm leading-6 text-muted-foreground">{event.summary}</p> : null}
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5"><Clock3 className="h-4 w-4" />{eventTime(event)}</span>
                    {event.location ? <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{event.location}</span> : null}
                  </div>
                </div>
              ))}</div> : <p className="mt-4 text-sm leading-6 text-muted-foreground">No group activities have been announced for this date.</p>}
            </div>
          </div>
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
            <CalendarDays className="h-8 w-8 text-primary/60" strokeWidth={1.4} />
            <p className="mt-5 font-serif text-xl font-semibold">This day is open.</p>
            <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">No liturgy or group activities have been published for this date.</p>
          </div>
        )}
      </article>
    </div>
  )
}
