// @vitest-environment node

import ExcelJS from 'exceljs'
import type { Payload } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import {
  applyCalendarWorkbookImport,
  previewCalendarWorkbookImport,
} from '@/features/calendar/reporting/calendarWorkbookImport'
import { createCalendarWorkbook } from '@/features/calendar/reporting/createCalendarWorkbook'
import type { CalendarReport } from '@/features/calendar/reporting/types'

const liturgy: CalendarReport['groups'][number]['liturgy'] = {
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
    { id: '1', moment: 'entrance', title: 'Tiến Vào Nhà Chúa' },
    { id: '2', moment: 'responsorial-psalm', title: 'Đáp Ca Chúa Nhật XXI' },
    { id: '3', moment: 'offertory', title: 'Lễ Dâng Cuộc Đời' },
    { id: '4', moment: 'communion', title: 'Tình Chúa Cao Vời' },
    { id: '5', moment: 'recessional', title: 'Ra Đi Loan Báo Tin Mừng' },
  ],
  preparationNotes: 'Original note.',
  updatedAt: '2026-08-20T14:00:00.000Z',
  createdAt: '2026-08-20T14:00:00.000Z',
  _status: 'published',
}

const event: CalendarReport['groups'][number]['events'][number] = {
  id: 31,
  title: 'Họp Hội đồng Mục vụ',
  summary: 'Cùng nhìn lại đời sống mục vụ.',
  startAt: '2026-08-23T18:00:00.000Z',
  endAt: null,
  allDay: false,
  category: 'ministry',
  ministryName: 'Pastoral Council',
  calendarGroups: ['parish'],
  location: 'Parish Hall',
  registrationURL: 'https://chungnhan.org/contact',
  contactEmail: 'website@chungnhan.org',
  updatedAt: '2026-08-20T14:00:00.000Z',
  createdAt: '2026-08-20T14:00:00.000Z',
  _status: 'published',
}

const report: CalendarReport = {
  from: '2026-08-23',
  generatedAt: '2026-08-20T14:00:00.000Z',
  groups: [{ dateKey: '2026-08-23', events: [event], liturgy }],
  includeDrafts: false,
  summary: {
    activityCount: 1,
    completeSongSetCount: 1,
    liturgicalDayCount: 1,
    missingSongSetCount: 0,
  },
  to: '2026-08-23',
}

async function editedWorkbook() {
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(await createCalendarWorkbook(report))
  workbook.getWorksheet('Parish Song Sets')!.getCell('C5').value = 'Tiến Vào Thánh Điện'
  workbook.getWorksheet('Liturgical Resources')!.getCell('H5').value =
    'Ca đoàn có mặt trước Thánh Lễ 30 phút.'
  workbook
    .getWorksheet('Parish Activities')!
    .addRow([
      new Date('2026-08-23T12:00:00.000Z'),
      new Date('2026-08-23T15:30:00.000Z'),
      null,
      'No',
      'Tập hát ca đoàn',
      'Ministry',
      'Ca đoàn',
      'VSL School | TNTT',
      'Nhà thờ',
      'Chuẩn bị cho Thánh Lễ chiều.',
      'music@chungnhan.org',
      null,
      '',
      '',
    ])
  return Buffer.from(await workbook.xlsx.writeBuffer())
}

function mockPayload() {
  return {
    create: vi.fn(async ({ data }) => ({ id: 99, ...data })),
    find: vi.fn(async () => ({ docs: [liturgy] })),
    findByID: vi.fn(async () => event),
    update: vi.fn(async ({ data, id }) => ({ id, ...data })),
  } as unknown as Payload
}

describe('calendar workbook round-trip import', () => {
  it('previews edited rows while ignoring unchanged records', async () => {
    const preview = await previewCalendarWorkbookImport(mockPayload(), await editedWorkbook())

    expect(preview.canApply).toBe(true)
    expect(preview.summary).toEqual({ create: 1, error: 0, skip: 1, update: 2 })
    expect(preview.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ action: 'update', sheet: 'Parish Song Sets' }),
        expect.objectContaining({ action: 'create', label: 'Tập hát ca đoàn' }),
      ]),
    )
  })

  it('applies combined liturgical edits and new activities as drafts', async () => {
    const payload = mockPayload()
    const result = await applyCalendarWorkbookImport(payload, await editedWorkbook())

    expect(result.applied).toEqual({ created: 1, updated: 1 })
    expect(payload.update).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'liturgical-days',
        data: expect.objectContaining({
          _status: 'draft',
          preparationNotes: 'Ca đoàn có mặt trước Thánh Lễ 30 phút.',
          parishSongSet: expect.arrayContaining([
            expect.objectContaining({ moment: 'entrance', title: 'Tiến Vào Thánh Điện' }),
          ]),
        }),
      }),
    )
    expect(payload.create).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'parish-events',
        data: expect.objectContaining({
          _status: 'draft',
          calendarGroups: ['vsl', 'tntt'],
          startAt: '2026-08-23T19:30:00.000Z',
          title: 'Tập hát ca đoàn',
        }),
      }),
    )
  })

  it('rejects workbooks without the hidden round-trip contract', async () => {
    const workbook = new ExcelJS.Workbook()
    workbook.addWorksheet('Parish Song Sets')
    const input = Buffer.from(await workbook.xlsx.writeBuffer())

    await expect(previewCalendarWorkbookImport(mockPayload(), input)).rejects.toThrow(
      'not a CHỨNG NHÂN round-trip calendar workbook',
    )
  })
})
