import type { MigrateUpArgs } from '@payloadcms/db-postgres'

import type { CalendarGroup } from '@/features/calendar/calendarGroups'

type StarterEvent = {
  allDay?: boolean
  calendarGroups?: CalendarGroup[]
  category?: 'community' | 'formation' | 'ministry' | 'service' | 'worship'
  date: string
  end?: string
  location?: string
  ministryName?: string
  notes?: string
  start?: string
  title: string
}

const SCHOOL_LOCATION = 'Vietnamese Martyrs Catholic Church campus'
const SOURCE_CALENDAR_URL =
  'https://docs.google.com/document/d/1EEsRKealj2WMaBKQizBT7TE-6zC8lRUS/edit'

const events: StarterEvent[] = [
  {
    date: '2026-09-12',
    title: 'Lớp (Class) 1',
    notes: 'Ngày Khai Giảng — First Day of Class\nNghi Thức Ủy Nhiệm Giảng Viên',
  },
  {
    date: '2026-09-19',
    title: 'Lớp (Class) 2',
    notes: 'Tết Trung Thu follows on Sunday, September 20, from 4:00–8:00 PM.',
  },
  {
    calendarGroups: ['parish', 'vsl', 'tntt'],
    category: 'community',
    date: '2026-09-20',
    end: '21:00',
    ministryName: 'VSL / TNTT / TSC',
    notes: 'TNTT/TSC parish celebration.',
    start: '16:00',
    title: 'Tết Trung Thu',
  },
  { date: '2026-09-26', title: 'Lớp (Class) 3' },
  {
    category: 'ministry',
    date: '2026-09-27',
    end: '16:00',
    start: '09:00',
    title: 'VSL Convocation',
  },
  {
    date: '2026-10-03',
    notes: 'Chiến dịch tháng Mân Côi.',
    title: 'Lớp (Class) 4',
  },
  { date: '2026-10-10', title: 'Lớp (Class) 5' },
  { date: '2026-10-17', title: 'Lớp (Class) 6' },
  { date: '2026-10-24', title: 'Lớp (Class) 7' },
  { date: '2026-10-31', title: 'Lớp (Class) 8' },
  {
    category: 'ministry',
    date: '2026-11-04',
    start: '19:00',
    title: 'VSL Giáo Viên Tĩnh Tâm — Teachers’ Retreat',
  },
  {
    allDay: true,
    category: 'community',
    date: '2026-11-07',
    title: 'Lễ Bổn Mạng Thánh Vinh Sơn Liêm — No Class',
  },
  {
    date: '2026-11-14',
    notes: 'Chiến dịch Belem.',
    title: 'Lớp (Class) 9',
  },
  { date: '2026-11-21', title: 'Lớp (Class) 10' },
  {
    allDay: true,
    date: '2026-11-28',
    title: 'No Class — Lễ Thanksgiving',
  },
  { date: '2026-12-05', title: 'Lớp (Class) 11' },
  {
    date: '2026-12-12',
    notes: 'VSL Christmas Party follows Sunday, December 13, at 5:00 PM.',
    title: 'Lớp (Class) 12',
  },
  {
    category: 'community',
    date: '2026-12-13',
    start: '17:00',
    title: 'VSL Christmas Party',
  },
  { date: '2026-12-19', title: 'Lớp (Class) 13' },
  {
    allDay: true,
    date: '2026-12-26',
    notes: 'Winter break.',
    title: 'No Class — Christmas Break',
  },
  {
    allDay: true,
    date: '2027-01-02',
    notes: 'Winter break.',
    title: 'No Class — Christmas Break',
  },
  { date: '2027-01-09', title: 'Lớp (Class) 14' },
  { date: '2027-01-16', title: 'Lớp (Class) 15' },
  { date: '2027-01-23', title: 'Lớp (Class) 16' },
  {
    allDay: true,
    category: 'community',
    date: '2027-01-30',
    notes: 'Chợ Tết.',
    title: 'No Class — Chợ Tết Nguyên Đán',
  },
  {
    allDay: true,
    category: 'community',
    date: '2027-02-06',
    notes: 'Tết Nguyên Đán — Saturday, February 6, 2027.',
    title: 'No Class — Tết Nguyên Đán',
  },
  { date: '2027-02-13', title: 'Lớp (Class) 17' },
  { date: '2027-02-20', title: 'Lớp (Class) 18' },
  { date: '2027-02-27', title: 'Lớp (Class) 19' },
  { date: '2027-03-06', title: 'Lớp (Class) 20' },
  { date: '2027-03-13', title: 'Lớp (Class) 21' },
  { date: '2027-03-20', title: 'Lớp (Class) 22' },
  {
    allDay: true,
    date: '2027-03-27',
    notes: 'Easter Sunday follows on March 28.',
    title: 'No Class — Lễ Phục Sinh',
  },
  {
    allDay: true,
    date: '2027-04-03',
    notes: 'Spring Break: March 29–April 2.',
    title: 'No Class — Spring Break',
  },
  { date: '2027-04-10', title: 'Lớp (Class) 23' },
  { date: '2027-04-17', title: 'Lớp (Class) 24' },
  { date: '2027-04-24', title: 'Lớp (Class) 25' },
  {
    calendarGroups: ['parish', 'vsl', 'tntt'],
    category: 'worship',
    date: '2027-04-25',
    ministryName: 'VSL / TNTT',
    notes: 'Diocesan schedule; the Bishop is expected to participate.',
    start: '14:00',
    title: 'Confirmation — Thánh Lễ Thêm Sức',
  },
  { date: '2027-05-01', title: 'Lớp (Class) 26' },
  { date: '2027-05-08', title: 'Lớp (Class) 27' },
  { date: '2027-05-15', title: 'Lớp (Class) 28' },
  {
    calendarGroups: ['parish', 'vsl', 'tntt'],
    category: 'worship',
    date: '2027-05-16',
    ministryName: 'VSL / TNTT',
    start: '10:30',
    title: 'XTRLLĐ — First Communion Mass',
  },
  {
    date: '2027-05-22',
    notes: 'Thi DVDH (GL/VN).',
    title: 'Lớp (Class) 29',
  },
  {
    allDay: true,
    category: 'community',
    date: '2027-06-05',
    location: 'Hội Trường — Parish Hall',
    title: 'Lễ Bế Giảng và Phát Thưởng',
  },
  {
    allDay: true,
    category: 'community',
    date: '2027-06-13',
    title: 'SVL Teachers — Year-End Picnic',
  },
]

function easternWallTimeToISO(date: string, time = '12:00'): string {
  const [year, month, day] = date.split('-').map(Number)
  const [hour, minute] = time.split(':').map(Number)
  const desired = Date.UTC(year, month - 1, day, hour, minute)
  let result = desired
  const formatter = new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    hour: '2-digit',
    hour12: false,
    minute: '2-digit',
    month: '2-digit',
    timeZone: 'America/New_York',
    year: 'numeric',
  })

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const rendered = formatter.formatToParts(new Date(result))
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      Number(rendered.find((entry) => entry.type === type)?.value ?? 0)
    const observed = Date.UTC(
      part('year'),
      part('month') - 1,
      part('day'),
      part('hour') % 24,
      part('minute'),
    )
    result += desired - observed
  }

  return new Date(result).toISOString()
}

export async function up({ payload }: MigrateUpArgs): Promise<void> {
  const existing = await payload.find({
    collection: 'parish-events',
    depth: 0,
    draft: true,
    limit: 500,
    overrideAccess: true,
    pagination: false,
    where: {
      and: [
        { startAt: { greater_than_equal: '2026-07-01T00:00:00.000Z' } },
        { startAt: { less_than_equal: '2027-06-30T23:59:59.999Z' } },
        { calendarGroups: { contains: 'vsl' } },
      ],
    },
  })
  const existingKeys = new Set(existing.docs.map((event) => `${event.startAt}|${event.title}`))

  for (const event of events) {
    const allDay = event.allDay === true
    const startAt = easternWallTimeToISO(event.date, event.start ?? (allDay ? '12:00' : '15:30'))
    const key = `${startAt}|${event.title}`
    if (existingKeys.has(key)) continue

    await payload.create({
      collection: 'parish-events',
      context: { disableRevalidate: true },
      data: {
        _status: 'published',
        allDay,
        calendarGroups: event.calendarGroups ?? ['vsl'],
        category: event.category ?? 'formation',
        endAt: event.end
          ? easternWallTimeToISO(event.date, event.end)
          : !allDay && !event.start
            ? easternWallTimeToISO(event.date, '18:00')
            : null,
        location: event.location ?? SCHOOL_LOCATION,
        ministryName: event.ministryName ?? 'Trường Thánh Vinh Sơn Liêm',
        registrationURL: SOURCE_CALENDAR_URL,
        startAt,
        summary: event.notes ?? null,
        title: event.title,
      },
      draft: false,
      overrideAccess: true,
    })
  }
}

// Imported calendar entries are editorial content and remain if the schema migration is rolled back.
export async function down(): Promise<void> {}
