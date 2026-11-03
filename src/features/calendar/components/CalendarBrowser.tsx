'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileText,
  MapPin,
  Music2,
} from 'lucide-react'

import { EditorialEyebrow, EditorialHeading } from '@/design-system'
import type { LiturgicalDay, ParishEvent } from '@/payload-types'
import { getSongMomentId, getSongMomentLabel } from '@/features/calendar/lib/songMoment'
import type { CalendarDateGroup } from '@/features/calendar/types'

const colorThemes: Record<LiturgicalDay['color'], { dot: string; border: string; wash: string }> = {
  green: { dot: 'bg-emerald-700', border: 'border-emerald-700/30', wash: 'bg-emerald-50' },
  white: { dot: 'bg-stone-300', border: 'border-stone-300', wash: 'bg-stone-50' },
  red: { dot: 'bg-red-700', border: 'border-red-700/30', wash: 'bg-red-50' },
  violet: { dot: 'bg-violet-700', border: 'border-violet-700/30', wash: 'bg-violet-50' },
  rose: { dot: 'bg-rose-500', border: 'border-rose-500/30', wash: 'bg-rose-50' },
  gold: { dot: 'bg-amber-500', border: 'border-amber-500/35', wash: 'bg-amber-50' },
}

const seasonLabels: Record<LiturgicalDay['season'], string> = {
  advent: 'Mùa Vọng', christmas: 'Mùa Giáng Sinh', 'ordinary-time': 'Mùa Thường Niên',
  lent: 'Mùa Chay', 'holy-week': 'Tuần Thánh', easter: 'Mùa Phục Sinh',
}

const categoryLabels: Record<ParishEvent['category'], string> = {
  worship: 'Worship & Prayer', formation: 'Faith Formation', ministry: 'Ministry Gathering',
  community: 'Community Life', service: 'Service & Outreach',
}

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function formatSelectedDate(key: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(`${key}T12:00:00Z`))
}

function formatEventTime(event: ParishEvent) {
  if (event.allDay) return 'All day'
  const start = new Date(event.startAt)
  if (Number.isNaN(start.getTime())) return null
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York',
  }).format(start)
}

function getUSCCBReadingsURL(key: string) {
  const [year, month, day] = key.split('-')
  return year && month && day
    ? `https://bible.usccb.org/bible/readings/${month}${day}${year.slice(-2)}.cfm`
    : 'https://bible.usccb.org/readings/calendar'
}

function getKPVReadingsURL(key: string) {
  return `https://kpv.vn/liturgy/mass-readings?date=${encodeURIComponent(key)}&mass=primary`
}

function CalendarCard({
  group,
  selectedKey,
  showSongSelections,
}: {
  group?: CalendarDateGroup
  selectedKey: string
  showSongSelections: boolean
}) {
  const liturgy = group?.liturgy ?? null
  const selectedSongs =
    liturgy?.parishSongSet?.filter((song) => song.hymn && typeof song.hymn === 'object') ?? []
  const events = group?.events ?? []
  const readingReference = group?.readingReference ?? null
  const theme = liturgy ? colorThemes[liturgy.color] : null
  const readings = readingReference
    ? [
        { citations: readingReference.reading1, label: 'Bài đọc I' },
        { citations: readingReference.psalm, label: 'Đáp ca' },
        { citations: readingReference.reading2, label: 'Bài đọc II' },
        { citations: readingReference.gospel, label: 'Tin Mừng' },
      ].filter((reading) => reading.citations?.length)
    : []

  return (
    <article
      aria-live="polite"
      className={`min-w-0 overflow-hidden rounded-3xl border bg-card shadow-sm ${theme?.border ?? 'border-border'}`}
    >
      <header className={`border-b border-border/70 px-6 py-5 sm:px-8 ${theme?.wash ?? 'bg-muted/25'}`}>
        <div className="flex items-center gap-3">
          {theme ? <span aria-hidden="true" className={`h-3 w-3 rounded-full ring-4 ring-white ${theme.dot}`} /> :
            <CalendarDays aria-hidden="true" className="h-5 w-5 text-primary" strokeWidth={1.6} />}
          <time className="text-xs font-bold uppercase tracking-[0.13em] text-primary" dateTime={selectedKey}>
            {formatSelectedDate(selectedKey)}
          </time>
        </div>
        <h3 className="mt-3 text-pretty font-serif text-2xl font-semibold leading-snug text-foreground sm:text-3xl">
          {liturgy?.titleVietnamese ?? (events.length ? 'Parish Activities' : 'No events scheduled')}
        </h3>
        {liturgy ? <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {seasonLabels[liturgy.season]}{liturgy.sundayCycle ? ` · Year ${liturgy.sundayCycle.toUpperCase()}` : ''}
        </p> : null}
      </header>

      {!group ? (
        <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center sm:px-8">
          <CalendarDays aria-hidden="true" className="h-8 w-8 text-primary/60" strokeWidth={1.4} />
          <p className="mt-5 max-w-sm font-serif text-xl font-semibold text-foreground">This day is open.</p>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">No liturgy or parish activities have been published for this date.</p>
        </div>
      ) : (
        <div className="grid xl:grid-cols-[minmax(0,2fr)_minmax(250px,1fr)]">
          <div className="p-6 sm:p-8">
            {liturgy ? <>
              <EditorialEyebrow>Prepare the Liturgy</EditorialEyebrow>
              {liturgy.titleEnglish ? <h4 className="mt-3 text-pretty font-serif text-xl font-semibold italic text-foreground">{liturgy.titleEnglish}</h4> : null}
              {liturgy.preparationNotes ? <p className="mt-4 leading-7 text-muted-foreground">{liturgy.preparationNotes}</p> : null}
              <section className="mt-7" aria-labelledby="daily-readings-heading">
                <p id="daily-readings-heading" className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary"><BookOpen aria-hidden="true" className="h-4 w-4" /> Bài đọc trong Thánh Lễ</p>
                {readings.length ? <ol className="mt-3 divide-y divide-border rounded-2xl border border-border bg-background px-5">{readings.map((reading) => <li className="grid gap-1 py-3.5 sm:grid-cols-[7rem_minmax(0,1fr)]" key={reading.label}><span className="text-xs font-bold uppercase tracking-[0.1em] text-primary/70">{reading.label}</span><span className="font-serif font-semibold text-foreground">{reading.citations!.map((item) => item.citation).join(' · ')}</span></li>)}</ol> : <p className="mt-3 text-sm leading-6 text-muted-foreground">Các trích dẫn sẽ được hiển thị tại đây khi đã được chuẩn bị.</p>}
              </section>
              <div className="mt-6 flex flex-wrap gap-2">
                <a href={getKPVReadingsURL(selectedKey)} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary/10">
                  <BookOpen aria-hidden="true" className="h-4 w-4" /> Bài đọc tiếng Việt <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
                <a href={getUSCCBReadingsURL(selectedKey)} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary/10">
                  <BookOpen aria-hidden="true" className="h-4 w-4" /> English Readings <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
                {showSongSelections && liturgy.parishSongSetPDFURL ? <a href={liturgy.parishSongSetPDFURL} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-sm font-semibold text-primary"><FileText aria-hidden="true" className="h-4 w-4" /> Songbook PDF</a> : null}
              </div>
              {liturgy.suggestedSongsURL ? <div className="mt-7 rounded-2xl border border-border p-5"><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary"><Music2 aria-hidden="true" className="h-4 w-4" /> Thánh ca gợi ý</p><a href={liturgy.suggestedSongsURL} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">Xem danh sách gợi ý <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" /></a></div> : null}
              {showSongSelections && selectedSongs.length ? (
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
                        <li className="grid gap-1 py-3 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-x-4" key={song.id ?? `${getSongMomentId(song.moment) ?? 'moment'}-${hymnTitle}`}>
                          <span className="whitespace-nowrap text-xs font-bold uppercase tracking-[0.1em] text-primary/70">{getSongMomentLabel(song.moment) ?? 'Thánh ca'}</span>
                          <span className="flex min-w-0 items-center gap-3 font-serif font-semibold text-foreground">
                            <span className="min-w-0">{hymnTitle}</span>
                            {hymnMP3URL || hymnPDFURL ? (
                              <span className="ml-auto inline-flex shrink-0 items-center gap-3">
                                {hymnMP3URL ? (
                                  <a aria-label={`Open MP3 for ${hymnTitle}`} className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline" href={hymnMP3URL} target="_blank" rel="noreferrer">
                                    <Music2 aria-hidden="true" className="h-4 w-4" /> MP3
                                  </a>
                                ) : null}
                                {hymnPDFURL ? (
                                  <a aria-label={`Open PDF for ${hymnTitle}`} className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline" href={hymnPDFURL} target="_blank" rel="noreferrer">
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
            </> : <div className="flex min-h-32 items-center"><div><EditorialEyebrow>Parish Life</EditorialEyebrow><p className="mt-4 font-serif text-xl font-semibold">A day to gather, learn, and serve together.</p></div></div>}
          </div>
          <div className="border-t border-border bg-muted/20 p-6 sm:p-8 xl:border-l xl:border-t-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Sự kiện trong ngày</p>
            {events.length ? <div className="mt-5 divide-y divide-border">{events.map((event) => {
              const time = formatEventTime(event)
              return <div className="py-5 first:pt-0 last:pb-0" key={event.id}><p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{categoryLabels[event.category]}</p><h4 className="mt-2 font-serif text-lg font-semibold">{event.title}</h4>{event.summary ? <p className="mt-2 text-sm leading-6 text-muted-foreground">{event.summary}</p> : null}<div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">{time ? <span className="inline-flex items-center gap-1.5"><Clock3 className="h-4 w-4" />{time}</span> : null}{event.location ? <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{event.location}</span> : null}</div>{event.registrationURL ? <a href={event.registrationURL} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">Event Details <ArrowUpRight className="h-3.5 w-3.5" /></a> : null}</div>
            })}</div> : <p className="mt-5 text-sm leading-6 text-muted-foreground">Parish activities for this date will appear here as they are announced.</p>}
          </div>
        </div>
      )}
    </article>
  )
}

export function CalendarBrowser({
  groups,
  showSongSelections,
}: {
  groups: CalendarDateGroup[]
  showSongSelections: boolean
}) {
  const initial = groups.find((group) => group.liturgy?.rank === 'sunday') ?? groups[0]
  const initialDate = new Date(`${initial.key}T12:00:00Z`)
  const [selectedKey, setSelectedKey] = useState(initial.key)
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(Date.UTC(initialDate.getUTCFullYear(), initialDate.getUTCMonth(), 1)))
  const groupsByDate = useMemo(() => new Map(groups.map((group) => [group.key, group])), [groups])
  const year = visibleMonth.getUTCFullYear()
  const month = visibleMonth.getUTCMonth()
  const leading = visibleMonth.getUTCDay()
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const cells = Array.from({ length: leading + daysInMonth }, (_, index) => index < leading ? null : index - leading + 1)

  function changeMonth(offset: number) {
    setVisibleMonth(new Date(Date.UTC(year, month + offset, 1)))
  }

  return <div className="mx-auto mt-14 grid max-w-6xl items-start gap-6 lg:mt-16 lg:grid-cols-[19rem_minmax(0,1fr)] xl:grid-cols-[21rem_minmax(0,1fr)]">
    <aside className="rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5 lg:sticky lg:top-24" aria-label="Choose a calendar date">
      <div className="flex items-center justify-between gap-3 px-1">
        <button type="button" aria-label="Previous month" onClick={() => changeMonth(-1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-primary transition hover:bg-muted"><ChevronLeft className="h-4 w-4" /></button>
        <p className="font-serif text-lg font-semibold">{new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(visibleMonth)}</p>
        <button type="button" aria-label="Next month" onClick={() => changeMonth(1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-primary transition hover:bg-muted"><ChevronRight className="h-4 w-4" /></button>
      </div>
      <div className="mt-5 grid grid-cols-7 text-center">{weekdays.map((day) => <span className="pb-2 text-[0.65rem] font-bold uppercase tracking-[0.08em] text-muted-foreground" key={day}>{day.slice(0, 1)}</span>)}
        {cells.map((day, index) => day === null ? <span key={`blank-${index}`} /> : (() => {
          const key = dateKey(year, month, day)
          const group = groupsByDate.get(key)
          const selected = key === selectedKey
          return <button type="button" aria-label={`${formatSelectedDate(key)}${group ? ', events available' : ''}`} aria-pressed={selected} onClick={() => setSelectedKey(key)} className={`relative mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${selected ? 'bg-primary font-bold text-primary-foreground shadow-sm' : 'hover:bg-muted'} ${group && !selected ? 'font-bold text-foreground' : ''}`} key={key}>{day}{group ? <span aria-hidden="true" className={`absolute bottom-1 h-1 w-1 rounded-full ${selected ? 'bg-primary-foreground' : group.liturgy ? colorThemes[group.liturgy.color].dot : 'bg-accent'}`} /> : null}</button>
        })())}
      </div>
      <p className="mt-4 border-t border-border pt-4 text-center text-xs leading-5 text-muted-foreground">Dates with a dot have published liturgy or parish activities.</p>
    </aside>
    <CalendarCard
      group={groupsByDate.get(selectedKey)}
      selectedKey={selectedKey}
      showSongSelections={showSongSelections}
    />
  </div>
}

export function EmptyCalendar() {
  return <div className="mx-auto mt-14 max-w-3xl rounded-3xl border border-dashed border-border bg-muted/25 px-7 py-16 text-center sm:px-12"><CalendarDays className="mx-auto h-9 w-9 text-primary" strokeWidth={1.4} /><EditorialHeading as="h3" align="center" balance={false} className="mt-5 text-pretty" size="sm">The calendar is being prepared.</EditorialHeading><p className="mx-auto mt-4 max-w-xl leading-7 text-muted-foreground">Sundays, solemnities, Vietnamese liturgical resources, and parish activities will appear here as the ministry team publishes them.</p><Link href="/contact" className="mt-8 inline-flex items-center gap-2 font-semibold text-primary hover:underline">Contact the Parish <ArrowUpRight className="h-4 w-4" /></Link></div>
}
