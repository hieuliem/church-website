// @vitest-environment node

import ExcelJS from 'exceljs'
import { describe, expect, it } from 'vitest'

import { createCalendarPDF } from '@/features/calendar/reporting/createCalendarPDF'
import { createCalendarWorkbook } from '@/features/calendar/reporting/createCalendarWorkbook'
import type { CalendarReport } from '@/features/calendar/reporting/types'
import type { MassMoment } from '@/payload-types'

function massMoment(id: number, value: string): MassMoment {
  return {
    id,
    label: value,
    value,
    sortOrder: id,
    createdAt: '2026-08-20T14:00:00.000Z',
    updatedAt: '2026-08-20T14:00:00.000Z',
  }
}

const report: CalendarReport = {
  from: '2026-08-23',
  generatedAt: '2026-08-20T14:00:00.000Z',
  groups: [
    {
      dateKey: '2026-08-23',
      events: [
        {
          id: 31,
          title: 'Họp Hội đồng Mục vụ',
          summary: 'Cùng nhìn lại đời sống mục vụ và chuẩn bị cho mùa thu.',
          startAt: '2026-08-23T18:00:00.000Z',
          allDay: false,
          category: 'ministry',
          ministryName: 'Pastoral Council',
          location: 'Parish Hall',
          registrationURL: 'https://chungnhan.org/contact',
          contactEmail: 'website@chungnhan.org',
          updatedAt: '2026-08-20T14:00:00.000Z',
          createdAt: '2026-08-20T14:00:00.000Z',
          _status: 'published',
        },
      ],
      liturgy: {
        id: 21,
        date: '2026-08-23T12:00:00.000Z',
        liturgicalCalendarKey: 'ordinary_time_21_sunday',
        titleVietnamese: 'Chúa Nhật XXI Thường Niên',
        titleEnglish: 'Twenty-first Sunday in Ordinary Time',
        season: 'ordinary-time',
        rank: 'sunday',
        color: 'green',
        sundayCycle: 'a',
        readingsURL: 'https://ktcgkpv.org/readings/mass-reading',
        suggestedSongsURL: 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30',
        parishSongSetPDFURL: 'https://drive.google.com/file/d/example/view',
        parishSongSet: [
          {
            id: '1',
            moment: massMoment(1, 'entrance'),
            hymn: {
              id: 1,
              title: 'Tiến Vào Nhà Chúa',
              firstBriefVerse: 'Chúa nhóm chúng tôi xưa thuộc về Ngài',
              moment: 1,
              suggestedSeason: [3],
              createdAt: '2026-08-20T14:00:00.000Z',
              updatedAt: '2026-08-20T14:00:00.000Z',
            },
          },
          {
            id: '2',
            moment: massMoment(2, 'responsorial-psalm'),
            hymn: {
              id: 2,
              title: 'Đáp Ca Chúa Nhật XXI',
              firstBriefVerse: 'Nhân danh Chúa chúng ta hãy ca ngợi',
              moment: 2,
              suggestedSeason: [3],
              createdAt: '2026-08-20T14:00:00.000Z',
              updatedAt: '2026-08-20T14:00:00.000Z',
            },
          },
          {
            id: '3',
            moment: massMoment(3, 'offertory'),
            hymn: {
              id: 3,
              title: 'Lễ Dâng Cuộc Đời',
              firstBriefVerse: 'Dâng sinh trên bàn thánh',
              moment: 3,
              suggestedSeason: [3],
              createdAt: '2026-08-20T14:00:00.000Z',
              updatedAt: '2026-08-20T14:00:00.000Z',
            },
          },
          {
            id: '4',
            moment: massMoment(4, 'communion'),
            hymn: {
              id: 4,
              title: 'Tình Chúa Cao Vời',
              firstBriefVerse: 'Linh Bầu Nhiệm trong lòng Chúa',
              moment: 4,
              suggestedSeason: [3],
              createdAt: '2026-08-20T14:00:00.000Z',
              updatedAt: '2026-08-20T14:00:00.000Z',
            },
          },
          {
            id: '5',
            moment: massMoment(5, 'recessional'),
            hymn: {
              id: 5,
              title: 'Ra Đi Loan Báo Tin Mừng',
              firstBriefVerse: 'Bước ngoặt mùa lễ đã bắt đầu',
              moment: 5,
              suggestedSeason: [3],
              createdAt: '2026-08-20T14:00:00.000Z',
              updatedAt: '2026-08-20T14:00:00.000Z',
            },
          },
        ],
        preparationNotes: 'Ca đoàn và các thừa tác viên có mặt trước Thánh Lễ 30 phút.',
        updatedAt: '2026-08-20T14:00:00.000Z',
        createdAt: '2026-08-20T14:00:00.000Z',
        _status: 'published',
      },
    },
  ],
  includeDrafts: false,
  summary: {
    activityCount: 1,
    completeSongSetCount: 1,
    liturgicalDayCount: 1,
    missingSongSetCount: 0,
  },
  to: '2026-08-23',
}

describe('calendar report exports', () => {
  it('creates a structured four-sheet Excel workbook', async () => {
    const buffer = await createCalendarWorkbook(report)
    const workbook = new ExcelJS.Workbook()
    await workbook.xlsx.load(buffer)

    expect(workbook.worksheets.map((worksheet) => worksheet.name)).toEqual([
      'Overview',
      'Parish Song Sets',
      'Parish Activities',
      'Liturgical Resources',
      '_CHUNG_NHAN',
    ])
    expect(workbook.getWorksheet('Overview')?.getCell('B7').value).toBe('Chúa Nhật XXI Thường Niên')
    expect(workbook.getWorksheet('Parish Song Sets')?.getCell('C5').value).toBe('Tiến Vào Nhà Chúa')
    expect(workbook.getWorksheet('Parish Activities')?.getCell('E5').value).toBe(
      'Họp Hội đồng Mục vụ',
    )
    expect(workbook.getWorksheet('Liturgical Resources')?.getCell('D5').value).toMatchObject({
      hyperlink: 'https://ktcgkpv.org/readings/mass-reading',
    })
    expect(workbook.getWorksheet('Liturgical Resources')?.getCell('E5').value).toMatchObject({
      hyperlink: 'https://bible.usccb.org/bible/readings/082326.cfm',
    })
    expect(workbook.getWorksheet('Parish Song Sets')?.getCell('J5').value).toBe('21')
    expect(workbook.getWorksheet('Parish Activities')?.getCell('H5').value).toBe('Parish-wide')
    expect(workbook.getWorksheet('Parish Activities')?.getCell('N5').value).toBe('31')
    expect(workbook.getWorksheet('_CHUNG_NHAN')?.state).toBe('veryHidden')
    expect(workbook.getWorksheet('_CHUNG_NHAN')?.getCell('B1').value).toBe(
      'chung-nhan-calendar-roundtrip',
    )
  })

  it('creates a PDF with embedded Vietnamese typography', async () => {
    const buffer = await createCalendarPDF(report)

    expect(buffer.subarray(0, 5).toString()).toBe('%PDF-')
    expect(buffer.length).toBeGreaterThan(10_000)
  })
})
