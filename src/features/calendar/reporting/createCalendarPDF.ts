import path from 'node:path'
import { readFileSync } from 'node:fs'

import PDFDocument from 'pdfkit'

import type { LiturgicalDay } from '@/payload-types'
import { formatCalendarGroups } from '@/features/calendar/calendarGroups'
import { getSongMomentLabel } from '@/features/calendar/lib/songMoment'

import {
  formatEnumLabel,
  formatEventTime,
  formatReportDate,
  formatReportDateTime,
  formatReportDateShort,
  getUSCCBReadingsURL,
} from './format'
import type { CalendarReport } from './types'

const COLORS = {
  cream: '#F8F0E3',
  gold: '#B58B3A',
  green: '#386A55',
  line: '#D9E0E3',
  muted: '#687782',
  navy: '#17364B',
  paleBlue: '#E8F0F4',
  paleGold: '#F4EAD5',
  text: '#26343E',
  white: '#FFFFFF',
}

const LITURGICAL_COLORS: Record<LiturgicalDay['color'], string> = {
  gold: '#D6A84D',
  green: '#4F8068',
  red: '#B95C59',
  rose: '#D58A9B',
  violet: '#7C6591',
  white: '#D8C9A8',
}

const PAGE_MARGIN = 42
const FOOTER_HEIGHT = 26

function getFontPath(filename: string) {
  return path.join(process.cwd(), 'src/assets/fonts/be-vietnam-pro', filename)
}

function registerFonts(document: PDFKit.PDFDocument) {
  document.registerFont('BeVietnam', readFileSync(getFontPath('BeVietnamPro-Regular.ttf')))
  document.registerFont(
    'BeVietnam-Semibold',
    readFileSync(getFontPath('BeVietnamPro-SemiBold.ttf')),
  )
}

function addPageHeader(document: PDFKit.PDFDocument, report: CalendarReport) {
  document
    .font('BeVietnam-Semibold')
    .fontSize(8)
    .fillColor(COLORS.green)
    .text('CHỨNG NHÂN PARISH CALENDAR', PAGE_MARGIN, 22, { characterSpacing: 1.1 })
  document
    .font('BeVietnam')
    .fontSize(8)
    .fillColor(COLORS.muted)
    .text(`${report.from} to ${report.to}`, PAGE_MARGIN, 22, {
      align: 'right',
      width: document.page.width - PAGE_MARGIN * 2,
    })
  document
    .moveTo(PAGE_MARGIN, 36)
    .lineTo(document.page.width - PAGE_MARGIN, 36)
    .lineWidth(0.6)
    .strokeColor(COLORS.line)
    .stroke()
  document.y = 48
}

function ensureSpace(document: PDFKit.PDFDocument, report: CalendarReport, height: number) {
  const availableBottom = document.page.height - PAGE_MARGIN - FOOTER_HEIGHT
  if (document.y + height <= availableBottom) return

  document.addPage()
  addPageHeader(document, report)
}

function drawMetric(
  document: PDFKit.PDFDocument,
  x: number,
  y: number,
  width: number,
  label: string,
  value: number,
) {
  document.roundedRect(x, y, width, 48, 6).fill(COLORS.paleGold)
  document
    .font('BeVietnam-Semibold')
    .fontSize(15)
    .fillColor(COLORS.navy)
    .text(String(value), x + 12, y + 8)
  document
    .font('BeVietnam')
    .fontSize(7.5)
    .fillColor(COLORS.muted)
    .text(label, x + 12, y + 29, {
      width: width - 24,
    })
}

function drawTitlePageContent(document: PDFKit.PDFDocument, report: CalendarReport) {
  document
    .font('BeVietnam-Semibold')
    .fontSize(25)
    .fillColor(COLORS.navy)
    .text('Parish Calendar Report', PAGE_MARGIN, 58)
  document
    .font('BeVietnam')
    .fontSize(11)
    .fillColor(COLORS.green)
    .text(`${formatReportDateShort(report.from)} - ${formatReportDateShort(report.to)}`)
  document
    .fontSize(8.5)
    .fillColor(COLORS.muted)
    .text(
      report.includeDrafts
        ? 'Planning edition - includes published records and drafts.'
        : 'Council edition - published records only.',
      { lineGap: 2 },
    )

  const contentWidth = document.page.width - PAGE_MARGIN * 2
  const metricGap = 10
  const metricWidth = (contentWidth - metricGap * 3) / 4
  const metricY = document.y + 18
  drawMetric(
    document,
    PAGE_MARGIN,
    metricY,
    metricWidth,
    'Liturgical days',
    report.summary.liturgicalDayCount,
  )
  drawMetric(
    document,
    PAGE_MARGIN + (metricWidth + metricGap),
    metricY,
    metricWidth,
    'Complete song sets',
    report.summary.completeSongSetCount,
  )
  drawMetric(
    document,
    PAGE_MARGIN + (metricWidth + metricGap) * 2,
    metricY,
    metricWidth,
    'Missing song sets',
    report.summary.missingSongSetCount,
  )
  drawMetric(
    document,
    PAGE_MARGIN + (metricWidth + metricGap) * 3,
    metricY,
    metricWidth,
    'Parish activities',
    report.summary.activityCount,
  )
  document.y = metricY + 67
}

function drawSectionLabel(document: PDFKit.PDFDocument, label: string) {
  document
    .font('BeVietnam-Semibold')
    .fontSize(8)
    .fillColor(COLORS.green)
    .text(label.toUpperCase(), PAGE_MARGIN + 12, document.y, { characterSpacing: 0.8 })
  document.moveDown(0.45)
}

function drawDateHeading(
  document: PDFKit.PDFDocument,
  report: CalendarReport,
  group: CalendarReport['groups'][number],
) {
  ensureSpace(document, report, 78)
  const y = document.y
  const color = group.liturgy ? LITURGICAL_COLORS[group.liturgy.color] : COLORS.gold

  document
    .roundedRect(PAGE_MARGIN, y, document.page.width - PAGE_MARGIN * 2, 58, 7)
    .fill(COLORS.paleBlue)
  document.rect(PAGE_MARGIN, y, 5, 58).fill(color)
  document
    .font('BeVietnam-Semibold')
    .fontSize(8)
    .fillColor(COLORS.green)
    .text(formatReportDate(group.dateKey), PAGE_MARGIN + 15, y + 9)
  document
    .font('BeVietnam-Semibold')
    .fontSize(13)
    .fillColor(COLORS.navy)
    .text(group.liturgy?.titleVietnamese ?? 'Parish Activities', PAGE_MARGIN + 15, y + 24, {
      ellipsis: true,
      width: document.page.width - PAGE_MARGIN * 2 - 30,
    })

  if (group.liturgy?.titleEnglish) {
    document
      .font('BeVietnam')
      .fontSize(8.5)
      .fillColor(COLORS.muted)
      .text(group.liturgy.titleEnglish, PAGE_MARGIN + 15, y + 42, {
        ellipsis: true,
        width: document.page.width - PAGE_MARGIN * 2 - 30,
      })
  }

  document.y = y + 69
}

function drawLiturgyDetails(
  document: PDFKit.PDFDocument,
  report: CalendarReport,
  liturgy: LiturgicalDay,
) {
  ensureSpace(document, report, 25)
  const details = [
    formatEnumLabel(liturgy.season),
    formatEnumLabel(liturgy.rank),
    formatEnumLabel(liturgy.color),
    liturgy.sundayCycle ? `Year ${liturgy.sundayCycle.toUpperCase()}` : '',
    liturgy._status ? formatEnumLabel(liturgy._status) : '',
  ].filter(Boolean)

  document
    .font('BeVietnam')
    .fontSize(8)
    .fillColor(COLORS.muted)
    .text(details.join('  /  '), PAGE_MARGIN + 12, document.y)
  document.moveDown(0.8)
}

function drawSongSet(document: PDFKit.PDFDocument, report: CalendarReport, liturgy: LiturgicalDay) {
  const songs = (liturgy.parishSongSet ?? []).flatMap((song) => {
    const hymn = song.hymn && typeof song.hymn === 'object' ? song.hymn : null
    if (!hymn) return []

    return [
      {
        label: getSongMomentLabel(song.moment) ?? 'Thánh ca',
        title: hymn.title,
      },
    ]
  })
  if (songs.length === 0) return

  ensureSpace(document, report, 36)
  drawSectionLabel(document, 'Our Parish Song Set')

  for (const song of songs) {
    ensureSpace(document, report, 17)
    const y = document.y
    document
      .font('BeVietnam-Semibold')
      .fontSize(8)
      .fillColor(COLORS.text)
      .text(song.label, PAGE_MARGIN + 20, y, { width: 150 })
    document
      .font('BeVietnam')
      .fontSize(8.5)
      .fillColor(COLORS.text)
      .text(song.title, PAGE_MARGIN + 175, y, {
        width: document.page.width - PAGE_MARGIN * 2 - 195,
      })
    document.y = Math.max(document.y, y + 15)
  }
  document.moveDown(0.45)
}

function drawActivities(
  document: PDFKit.PDFDocument,
  report: CalendarReport,
  events: CalendarReport['groups'][number]['events'],
) {
  ensureSpace(document, report, 36)
  drawSectionLabel(document, 'Parish Activities')

  if (events.length === 0) {
    document
      .font('BeVietnam')
      .fontSize(8.5)
      .fillColor(COLORS.muted)
      .text('No parish activities entered for this date.', PAGE_MARGIN + 20)
    document.moveDown(0.6)
    return
  }

  for (const event of events) {
    const summaryHeight = event.summary
      ? document.heightOfString(event.summary, {
          width: document.page.width - PAGE_MARGIN * 2 - 205,
        })
      : 0
    const rowHeight = Math.max(25, summaryHeight + 12)
    ensureSpace(document, report, rowHeight + 8)
    const y = document.y

    document
      .font('BeVietnam-Semibold')
      .fontSize(8.5)
      .fillColor(COLORS.navy)
      .text(formatEventTime(event), PAGE_MARGIN + 20, y, { width: 65 })
    document
      .font('BeVietnam-Semibold')
      .fillColor(COLORS.text)
      .text(event.title, PAGE_MARGIN + 88, y, { width: 185 })
    document
      .font('BeVietnam')
      .fontSize(8)
      .fillColor(COLORS.muted)
      .text(
        [
          event.summary,
          `Calendars: ${formatCalendarGroups(event.calendarGroups)}`,
          event.location ? `Location: ${event.location}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
        PAGE_MARGIN + 280,
        y,
        { lineGap: 2, width: document.page.width - PAGE_MARGIN * 2 - 300 },
      )
    document.y = y + rowHeight
    document
      .moveTo(PAGE_MARGIN + 20, document.y)
      .lineTo(document.page.width - PAGE_MARGIN - 12, document.y)
      .lineWidth(0.4)
      .strokeColor(COLORS.line)
      .stroke()
    document.y += 7
  }
}

function drawResources(
  document: PDFKit.PDFDocument,
  report: CalendarReport,
  liturgy: LiturgicalDay,
  dateKey: string,
) {
  const resources = [
    ['Vietnamese Readings', liturgy.readingsURL],
    ['English Readings', getUSCCBReadingsURL(dateKey)],
    ['Suggested Liturgical Songs', liturgy.suggestedSongsURL],
    ['Parish Songbook PDF', liturgy.parishSongSetPDFURL],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]))

  if (resources.length === 0 && !liturgy.preparationNotes) return

  ensureSpace(document, report, 40)
  drawSectionLabel(document, 'Resources and Preparation')

  const startY = document.y
  let x = PAGE_MARGIN + 20
  for (const [label, url] of resources) {
    const width = document.widthOfString(label) + 13
    document
      .font('BeVietnam-Semibold')
      .fontSize(8)
      .fillColor(COLORS.green)
      .text(label, x, startY, { link: url, underline: true })
    x += width
  }
  document.y = startY + 15

  if (liturgy.preparationNotes) {
    document
      .font('BeVietnam')
      .fontSize(8)
      .fillColor(COLORS.muted)
      .text(liturgy.preparationNotes, PAGE_MARGIN + 20, document.y, {
        lineGap: 2,
        width: document.page.width - PAGE_MARGIN * 2 - 40,
      })
  }
  document.moveDown(0.75)
}

function addFooters(document: PDFKit.PDFDocument, report: CalendarReport) {
  const range = document.bufferedPageRange()

  for (let index = range.start; index < range.start + range.count; index += 1) {
    document.switchToPage(index)
    const bottomMargin = document.page.margins.bottom
    document.page.margins.bottom = 0
    const y = document.page.height - PAGE_MARGIN - 7
    document
      .moveTo(PAGE_MARGIN, y - 6)
      .lineTo(document.page.width - PAGE_MARGIN, y - 6)
      .lineWidth(0.5)
      .strokeColor(COLORS.line)
      .stroke()
    document
      .font('BeVietnam')
      .fontSize(7)
      .fillColor(COLORS.muted)
      .text(`Generated ${formatReportDateTime(report.generatedAt)}`, PAGE_MARGIN, y, {
        lineBreak: false,
        width: 250,
      })
    document.text(`Page ${index - range.start + 1} of ${range.count}`, PAGE_MARGIN, y, {
      align: 'right',
      lineBreak: false,
      width: document.page.width - PAGE_MARGIN * 2,
    })
    document.page.margins.bottom = bottomMargin
  }
}

export async function createCalendarPDF(report: CalendarReport): Promise<Buffer> {
  const chunks: Buffer[] = []
  const document = new PDFDocument({
    bufferPages: true,
    font: getFontPath('BeVietnamPro-Regular.ttf'),
    info: {
      Author: 'CHỨNG NHÂN Church Website',
      Subject: 'Parish liturgical calendar, song sets, resources, and activities',
      Title: `Parish Calendar Report ${report.from} to ${report.to}`,
    },
    layout: 'landscape',
    margin: PAGE_MARGIN,
    size: 'LETTER',
  })

  const completed = new Promise<Buffer>((resolve, reject) => {
    document.on('data', (chunk: Buffer) => chunks.push(chunk))
    document.on('end', () => resolve(Buffer.concat(chunks)))
    document.on('error', reject)
  })

  registerFonts(document)
  addPageHeader(document, report)
  drawTitlePageContent(document, report)

  if (report.groups.length === 0) {
    document
      .font('BeVietnam')
      .fontSize(11)
      .fillColor(COLORS.muted)
      .text(
        'No liturgical days or parish activities were found in this period.',
        PAGE_MARGIN,
        document.y + 20,
      )
  } else {
    for (const group of report.groups) {
      drawDateHeading(document, report, group)
      if (group.liturgy) {
        drawLiturgyDetails(document, report, group.liturgy)
        drawSongSet(document, report, group.liturgy)
      }
      drawActivities(document, report, group.events)
      if (group.liturgy) drawResources(document, report, group.liturgy, group.dateKey)
      document.moveDown(0.7)
    }
  }

  addFooters(document, report)
  document.end()

  return completed
}
