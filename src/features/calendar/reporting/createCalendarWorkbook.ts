import ExcelJS, { type Cell, type Row, type Worksheet } from 'exceljs'

import type { LiturgicalDay } from '@/payload-types'
import { formatCalendarGroups } from '@/features/calendar/calendarGroups'
import { getSongMomentValue } from '@/features/calendar/lib/songMoment'

import { formatEnumLabel, getUSCCBReadingsURL } from './format'
import { SONG_MOMENTS, SONG_MOMENT_LABELS, type CalendarReport, type SongMoment } from './types'
import {
  CALENDAR_WORKBOOK_FORMAT,
  CALENDAR_WORKBOOK_SHEETS,
  CALENDAR_WORKBOOK_VERSION,
  PARISH_EVENT_CATEGORIES,
} from './workbookContract'

const COLORS = {
  cream: 'FFF8F0E3',
  gold: 'FFB58B3A',
  green: 'FF386A55',
  navy: 'FF17364B',
  paleBlue: 'FFE8F0F4',
  paleGold: 'FFF4EAD5',
  text: 'FF26343E',
  white: 'FFFFFFFF',
}

const LITURGICAL_COLORS: Record<LiturgicalDay['color'], string> = {
  gold: 'FFD6A84D',
  green: 'FF4F8068',
  red: 'FFB95C59',
  rose: 'FFD58A9B',
  violet: 'FF7C6591',
  white: 'FFF1E9D7',
}

function getExcelDate(dateKey: string): Date {
  return new Date(`${dateKey}T12:00:00.000Z`)
}

function getEasternExcelDate(value: string | null | undefined): Date | null {
  if (!value) return null
  const parts = new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    hour: '2-digit',
    hour12: false,
    minute: '2-digit',
    month: '2-digit',
    second: '2-digit',
    timeZone: 'America/New_York',
    year: 'numeric',
  }).formatToParts(new Date(value))
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((candidate) => candidate.type === type)?.value ?? 0)

  return new Date(
    Date.UTC(
      part('year'),
      part('month') - 1,
      part('day'),
      part('hour') % 24,
      part('minute'),
      part('second'),
    ),
  )
}

function addImportInstruction(worksheet: Worksheet, lastColumn: number, text: string) {
  worksheet.mergeCells(3, 1, 3, lastColumn)
  const cell = worksheet.getCell(3, 1)
  cell.value = text
  cell.font = { color: { argb: COLORS.green }, italic: true, name: 'Be Vietnam Pro', size: 9 }
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.paleGold } }
  cell.alignment = { vertical: 'middle', wrapText: true }
  worksheet.getRow(3).height = 27
}

function styleTitleBlock(
  worksheet: Worksheet,
  title: string,
  subtitle: string,
  lastColumn: number,
) {
  worksheet.mergeCells(1, 1, 1, lastColumn)
  worksheet.mergeCells(2, 1, 2, lastColumn)

  const titleCell = worksheet.getCell(1, 1)
  titleCell.value = title
  titleCell.font = { bold: true, color: { argb: COLORS.white }, name: 'Be Vietnam Pro', size: 20 }
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.navy } }
  titleCell.alignment = { vertical: 'middle' }

  const subtitleCell = worksheet.getCell(2, 1)
  subtitleCell.value = subtitle
  subtitleCell.font = { color: { argb: COLORS.cream }, name: 'Be Vietnam Pro', size: 10 }
  subtitleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.navy } }
  subtitleCell.alignment = { vertical: 'middle' }

  worksheet.getRow(1).height = 32
  worksheet.getRow(2).height = 22
}

function styleHeader(row: Row) {
  row.height = 30
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: COLORS.white }, name: 'Be Vietnam Pro', size: 10 }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.green } }
    cell.alignment = { vertical: 'middle', wrapText: true }
    cell.border = { bottom: { color: { argb: COLORS.gold }, style: 'medium' } }
  })
}

function styleBodyRows(worksheet: Worksheet, firstRow: number) {
  for (let rowNumber = firstRow; rowNumber <= worksheet.rowCount; rowNumber += 1) {
    const row = worksheet.getRow(rowNumber)
    row.alignment = { vertical: 'top', wrapText: true }
    row.font = { color: { argb: COLORS.text }, name: 'Be Vietnam Pro', size: 10 }
    if ((rowNumber - firstRow) % 2 === 1) {
      row.eachCell((cell) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFB' } }
      })
    }
  }
}

function addHyperlink(cell: Cell, url: string | null | undefined, label = 'Open link') {
  if (!url) return
  cell.value = { hyperlink: url, text: label }
  cell.font = { color: { argb: 'FF466B83' }, name: 'Be Vietnam Pro', underline: true }
}

function setupWorksheet(worksheet: Worksheet, repeatRow: number) {
  worksheet.views = [{ state: 'frozen', ySplit: repeatRow }]
  worksheet.pageSetup = {
    fitToPage: true,
    fitToWidth: 1,
    margins: { bottom: 0.5, footer: 0.25, header: 0.25, left: 0.35, right: 0.35, top: 0.5 },
    orientation: 'landscape',
  }
  worksheet.headerFooter.oddFooter = '&LCHỨNG NHÂN Parish Calendar&C&D&RPage &P of &N'
  worksheet.properties.defaultRowHeight = 20
}

function addOverview(workbook: ExcelJS.Workbook, report: CalendarReport) {
  const worksheet = workbook.addWorksheet(CALENDAR_WORKBOOK_SHEETS.overview, {
    properties: { tabColor: { argb: COLORS.gold } },
  })
  worksheet.columns = [
    { key: 'date', width: 18 },
    { key: 'vietnamese', width: 35 },
    { key: 'english', width: 34 },
    { key: 'cycle', width: 12 },
    { key: 'season', width: 18 },
    { key: 'songs', width: 15 },
    { key: 'activities', width: 12 },
    { key: 'status', width: 12 },
  ]

  styleTitleBlock(
    worksheet,
    'CHỨNG NHÂN - Parish Calendar Report',
    `${report.from} through ${report.to} • ${report.includeDrafts ? 'Published and draft records' : 'Published records only'}`,
    8,
  )

  worksheet.getCell('A4').value = 'Liturgical days'
  worksheet.getCell('B4').value = report.summary.liturgicalDayCount
  worksheet.getCell('C4').value = 'Complete song sets'
  worksheet.getCell('D4').value = report.summary.completeSongSetCount
  worksheet.getCell('E4').value = 'Missing song sets'
  worksheet.getCell('F4').value = report.summary.missingSongSetCount
  worksheet.getCell('G4').value = 'Parish activities'
  worksheet.getCell('H4').value = report.summary.activityCount
  worksheet.getRow(4).height = 26
  worksheet.getRow(4).eachCell((cell, column) => {
    cell.font = {
      bold: column % 2 === 1,
      color: { argb: column % 2 === 1 ? COLORS.green : COLORS.navy },
      name: 'Be Vietnam Pro',
      size: column % 2 === 1 ? 9 : 14,
    }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.paleGold } }
    cell.alignment = { vertical: 'middle' }
  })

  const headerRow = worksheet.getRow(6)
  headerRow.values = [
    'Date',
    'Vietnamese Celebration',
    'English Celebration',
    'Cycle',
    'Season / Color',
    'Song Coverage',
    'Activities',
    'Status',
  ]
  styleHeader(headerRow)

  for (const group of report.groups) {
    const liturgy = group.liturgy
    const songCount = liturgy?.parishSongSet?.length ?? 0
    const row = worksheet.addRow({
      activities: group.events.length,
      cycle: liturgy?.sundayCycle ? `Year ${liturgy.sundayCycle.toUpperCase()}` : '',
      date: getExcelDate(group.dateKey),
      english: liturgy?.titleEnglish ?? '',
      season: liturgy
        ? `${formatEnumLabel(liturgy.season)} / ${formatEnumLabel(liturgy.color)}`
        : '',
      songs: liturgy ? `${songCount} of 5` : '',
      status: liturgy?._status ? formatEnumLabel(liturgy._status) : '',
      vietnamese: liturgy?.titleVietnamese ?? '',
    })
    row.getCell('date').numFmt = 'ddd, mmm d, yyyy'
    if (liturgy) {
      row.getCell('vietnamese').border = {
        left: { color: { argb: LITURGICAL_COLORS[liturgy.color] }, style: 'thick' },
      }
    }
  }

  styleBodyRows(worksheet, 7)
  worksheet.autoFilter = { from: 'A6', to: 'H6' }
  setupWorksheet(worksheet, 6)
}

function addSongSets(workbook: ExcelJS.Workbook, report: CalendarReport) {
  const worksheet = workbook.addWorksheet(CALENDAR_WORKBOOK_SHEETS.songs, {
    properties: { tabColor: { argb: COLORS.green } },
  })
  worksheet.columns = [
    { key: 'date', width: 17 },
    { key: 'celebration', width: 34 },
    ...SONG_MOMENTS.map((moment) => ({ key: moment, width: 25 })),
    { key: 'pdf', width: 18 },
    { key: 'status', width: 12 },
    { key: 'recordID', width: 14, hidden: true },
  ]

  styleTitleBlock(
    worksheet,
    'Our Parish Song Sets',
    'Five-song liturgical sequence prepared for each Sunday or celebration.',
    10,
  )
  addImportInstruction(
    worksheet,
    10,
    'EDITABLE • Update the five song titles and parish PDF. Keep the hidden Record ID column intact; imported changes are saved as drafts.',
  )

  const headerRow = worksheet.getRow(4)
  headerRow.values = [
    'Date',
    'Celebration',
    ...SONG_MOMENTS.map((moment) => SONG_MOMENT_LABELS[moment]),
    'Songbook PDF',
    'Status',
    'Record ID',
  ]
  styleHeader(headerRow)

  for (const group of report.groups) {
    const liturgy = group.liturgy
    if (!liturgy) continue

    const songs = new Map<SongMoment, string>()
    for (const song of liturgy.parishSongSet ?? []) {
      const moment = getSongMomentValue(song.moment)
      if (!moment || !SONG_MOMENTS.includes(moment as SongMoment)) continue

      const hymn = song.hymn && typeof song.hymn === 'object' ? song.hymn : null
      songs.set(moment as SongMoment, hymn?.title ?? '')
    }
    const row = worksheet.addRow({
      celebration: liturgy.titleVietnamese,
      date: getExcelDate(group.dateKey),
      entrance: songs.get('entrance') ?? '',
      'responsorial-psalm': songs.get('responsorial-psalm') ?? '',
      offertory: songs.get('offertory') ?? '',
      communion: songs.get('communion') ?? '',
      recessional: songs.get('recessional') ?? '',
      recordID: String(liturgy.id),
      status: formatEnumLabel(liturgy._status),
    })
    row.getCell('date').numFmt = 'mmm d, yyyy'
    addHyperlink(row.getCell('pdf'), liturgy.parishSongSetPDFURL, 'Open parish PDF')
  }

  styleBodyRows(worksheet, 5)
  worksheet.autoFilter = { from: 'A4', to: 'J4' }
  setupWorksheet(worksheet, 4)
}

function addActivities(workbook: ExcelJS.Workbook, report: CalendarReport) {
  const worksheet = workbook.addWorksheet(CALENDAR_WORKBOOK_SHEETS.activities, {
    properties: { tabColor: { argb: COLORS.navy } },
  })
  worksheet.columns = [
    { key: 'date', width: 17 },
    { key: 'start', width: 22 },
    { key: 'end', width: 22 },
    { key: 'allDay', width: 12 },
    { key: 'title', width: 30 },
    { key: 'category', width: 18 },
    { key: 'ministry', width: 20 },
    { key: 'calendars', width: 27 },
    { key: 'location', width: 24 },
    { key: 'summary', width: 38 },
    { key: 'contact', width: 26 },
    { key: 'link', width: 16 },
    { key: 'status', width: 12 },
    { key: 'recordID', width: 14, hidden: true },
  ]

  styleTitleBlock(
    worksheet,
    'Parish Activities',
    'Gatherings, formation, ministry life, worship, and service during the selected period.',
    14,
  )
  addImportInstruction(
    worksheet,
    14,
    'EDITABLE • Existing rows update by hidden Record ID. Add a row for a new activity. Separate shared calendars with | (for example VSL School | TNTT). All imports become drafts.',
  )

  const headerRow = worksheet.getRow(4)
  headerRow.values = [
    'Calendar Date',
    'Starts',
    'Ends',
    'All Day',
    'Activity',
    'Category',
    'Ministry',
    'Shared Calendars',
    'Location',
    'Summary',
    'Contact',
    'Information',
    'Status',
    'Record ID',
  ]
  styleHeader(headerRow)

  for (const group of report.groups) {
    for (const event of group.events) {
      const row = worksheet.addRow({
        category: formatEnumLabel(event.category),
        contact: event.contactEmail ?? '',
        date: getExcelDate(group.dateKey),
        end: getEasternExcelDate(event.endAt),
        allDay: event.allDay ? 'Yes' : 'No',
        location: event.location ?? '',
        ministry: event.ministryName ?? '',
        calendars: formatCalendarGroups(event.calendarGroups),
        recordID: String(event.id),
        start: getEasternExcelDate(event.startAt),
        status: formatEnumLabel(event._status),
        summary: event.summary ?? '',
        title: event.title,
      })
      row.getCell('date').numFmt = 'mmm d, yyyy'
      row.getCell('start').numFmt = 'mmm d, yyyy h:mm AM/PM'
      row.getCell('end').numFmt = 'mmm d, yyyy h:mm AM/PM'
      addHyperlink(row.getCell('link'), event.registrationURL)
    }
  }

  styleBodyRows(worksheet, 5)
  worksheet.autoFilter = { from: 'A4', to: 'N4' }
  worksheet.getColumn('allDay').eachCell((entry, rowNumber) => {
    if (rowNumber >= 5) entry.dataValidation = { formulae: ['"Yes,No"'], type: 'list' }
  })
  worksheet.getColumn('category').eachCell((entry, rowNumber) => {
    if (rowNumber >= 5) {
      entry.dataValidation = {
        allowBlank: false,
        formulae: [`"${PARISH_EVENT_CATEGORIES.map(formatEnumLabel).join(',')}"`],
        type: 'list',
      }
    }
  })
  setupWorksheet(worksheet, 4)
}

function addResources(workbook: ExcelJS.Workbook, report: CalendarReport) {
  const worksheet = workbook.addWorksheet(CALENDAR_WORKBOOK_SHEETS.resources, {
    properties: { tabColor: { argb: COLORS.paleBlue } },
  })
  worksheet.columns = [
    { key: 'date', width: 17 },
    { key: 'vietnamese', width: 34 },
    { key: 'english', width: 32 },
    { key: 'readings', width: 19 },
    { key: 'englishReadings', width: 19 },
    { key: 'suggested', width: 19 },
    { key: 'parish', width: 19 },
    { key: 'notes', width: 45 },
    { key: 'status', width: 12 },
    { key: 'recordID', width: 14, hidden: true },
  ]

  styleTitleBlock(
    worksheet,
    'Liturgical Resources',
    'Readings, suggested music, parish PDFs, and preparation notes.',
    10,
  )
  addImportInstruction(
    worksheet,
    10,
    'EDITABLE • Update readings, suggested songs, parish PDF, and preparation notes. English readings are generated automatically from the date.',
  )

  const headerRow = worksheet.getRow(4)
  headerRow.values = [
    'Date',
    'Vietnamese Celebration',
    'English Celebration',
    'Vietnamese Readings',
    'English Readings (USCCB)',
    'Suggested Songs',
    'Parish Songbook PDF',
    'Preparation Notes',
    'Status',
    'Record ID',
  ]
  styleHeader(headerRow)

  for (const group of report.groups) {
    const liturgy = group.liturgy
    if (!liturgy) continue

    const row = worksheet.addRow({
      date: getExcelDate(group.dateKey),
      english: liturgy.titleEnglish ?? '',
      notes: liturgy.preparationNotes ?? '',
      recordID: String(liturgy.id),
      status: formatEnumLabel(liturgy._status),
      vietnamese: liturgy.titleVietnamese,
    })
    row.getCell('date').numFmt = 'mmm d, yyyy'
    addHyperlink(row.getCell('readings'), liturgy.readingsURL)
    addHyperlink(row.getCell('englishReadings'), getUSCCBReadingsURL(group.dateKey))
    addHyperlink(row.getCell('suggested'), liturgy.suggestedSongsURL)
    addHyperlink(row.getCell('parish'), liturgy.parishSongSetPDFURL, 'Open parish PDF')
  }

  styleBodyRows(worksheet, 5)
  worksheet.autoFilter = { from: 'A4', to: 'J4' }
  setupWorksheet(worksheet, 4)
}

export async function createCalendarWorkbook(report: CalendarReport): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'CHỨNG NHÂN Church Website'
  workbook.created = new Date(report.generatedAt)
  workbook.modified = new Date(report.generatedAt)
  workbook.subject = 'Parish liturgical calendar, song sets, resources, and activities'
  workbook.title = `Parish Calendar Report ${report.from} to ${report.to}`

  addOverview(workbook, report)
  addSongSets(workbook, report)
  addActivities(workbook, report)
  addResources(workbook, report)

  const metadata = workbook.addWorksheet(CALENDAR_WORKBOOK_SHEETS.metadata, {
    state: 'veryHidden',
  })
  metadata.addRows([
    ['format', CALENDAR_WORKBOOK_FORMAT],
    ['version', CALENDAR_WORKBOOK_VERSION],
    ['exportedAt', report.generatedAt],
    ['from', report.from],
    ['to', report.to],
  ])

  return Buffer.from(await workbook.xlsx.writeBuffer())
}
