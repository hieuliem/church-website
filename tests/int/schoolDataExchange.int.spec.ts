import ExcelJS from 'exceljs'
import type { PayloadRequest } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import {
  createVSLWorkbook,
  previewVSLWorkbookImport,
} from '@/features/school-registration/dataExchange'

const family = {
  id: 10,
  parishFamilyID: 'F-100',
  status: 'active',
  address: '123 Parish Way',
  emergencyContactName: 'Maria Nguyễn',
  emergencyContactPhone: '804-555-0100',
  fatherName: 'Joseph Nguyễn',
  fatherPhone: '804-555-0101',
  fatherEmail: 'father@example.com',
  motherName: 'Anna Nguyễn',
  motherPhone: '804-555-0102',
  motherEmail: 'mother@example.com',
}
const student = {
  id: 20,
  family: 10,
  siblingOrder: 1,
  active: true,
  studentName: 'Têrêsa Nguyễn',
  baptismalName: 'Têrêsa',
  dateOfBirth: '2017-04-12',
  baptismDate: '2017-06-18',
  baptismChurch: 'Giáo Xứ Chứng Nhân',
  firstCommunion: false,
  allergies: 'Peanut allergy',
}
const enrollment = {
  catechismClass: 40,
  id: 30,
  family: 10,
  student: 20,
  vietnameseClass: 41,
  reference: 'VSL-2026-TEST',
  registrationStatus: 'complete',
  schoolYear: '2026–2027',
  requestedCatechismClass: 'Giáo lý 3',
  previousCatechismClass: 'Giáo lý 2',
  previousVietnameseClass: 'Việt ngữ 2',
  program: 'both',
  childOrder: 'first',
  expectedTuition: 300,
  paymentStatus: 'received',
  paymentMethod: 'check',
  checkNumber: '1024',
  amountPaid: 300,
  paymentReceivedAt: '2026-08-20T12:00:00.000Z',
  certificatesRequired: false,
  certificatesVerified: true,
  staffNotes: 'Reviewed in person',
}
const schoolClasses = [
  {
    id: 40,
    active: true,
    className: 'Giáo lý 3A',
    leadTeacher: 50,
    program: 'catechism',
    schoolYear: '2026–2027',
  },
  {
    id: 41,
    active: true,
    className: 'Việt ngữ 3A',
    program: 'vietnamese',
    schoolYear: '2026–2027',
  },
]
const schoolStaff = [{ id: 50, displayName: 'Maria Nguyễn' }]

function requestMock() {
  const documents: Record<string, Record<string, unknown>> = {
    'school-enrollments': enrollment,
    'school-families': family,
    'school-students': student,
  }
  return {
    payload: {
      find: vi.fn(async ({ collection }: { collection: string }) => ({
        docs:
          collection === 'school-classes'
            ? schoolClasses
            : collection === 'school-staff'
              ? schoolStaff
              : documents[collection]
                ? [documents[collection]]
                : [],
      })),
      findByID: vi.fn(async ({ collection, id }: { collection: string; id: string }) => {
        const document = documents[collection]
        if (String(document.id) !== String(id)) throw new Error('not found')
        return document
      }),
    },
  } as unknown as PayloadRequest
}

async function loadWorkbook(buffer: Buffer) {
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(buffer)
  return workbook
}

describe('VSL school data workbooks', () => {
  it('keeps the everyday roster privacy-minimized', async () => {
    const workbook = await loadWorkbook(
      await createVSLWorkbook(requestMock(), '2026–2027', 'minimal-roster'),
    )
    const sheet = workbook.getWorksheet('Everyday Roster')!
    const headers = Array.from(sheet.getRow(4).values as unknown[]).join('|')
    expect(headers).toContain('Student Name')
    expect(headers).toContain('Confirmed Catechism')
    expect(sheet.getCell('B5').text).toBe('Giáo lý 3A')
    expect(headers).not.toContain('Address')
    expect(headers).not.toContain('Allergies')
    expect(headers).not.toContain('Phone')
  })

  it('includes only safety-oriented contact details in the emergency roster', async () => {
    const workbook = await loadWorkbook(
      await createVSLWorkbook(requestMock(), '2026–2027', 'emergency-roster'),
    )
    const headers = Array.from(
      workbook.getWorksheet('Emergency Roster')!.getRow(4).values as unknown[],
    ).join('|')
    expect(headers).toContain('Allergies / Medical Notes')
    expect(headers).toContain('Emergency Phone')
    expect(headers).not.toContain('Address')
    expect(headers).not.toContain('Email')
  })

  it('prepares a privacy-minimized roster for one confirmed class', async () => {
    const workbook = await loadWorkbook(
      await createVSLWorkbook(requestMock(), '2026–2027', 'minimal-roster', '40'),
    )
    const sheet = workbook.getWorksheet('Everyday Roster')!
    expect(sheet.getCell('A1').text).toContain('Giáo lý 3A')
    expect(sheet.getCell('A2').text).toContain('Teacher: Maria Nguyễn')
    expect(sheet.getCell('A5').text).toBe('Têrêsa Nguyễn')
  })

  it('previews edits to existing records without creating records', async () => {
    const req = requestMock()
    const workbook = await loadWorkbook(await createVSLWorkbook(req, '2026–2027', 'data-exchange'))
    workbook.getWorksheet('Students')!.getCell('D5').value = 'Têrêsa Maria Nguyễn'
    const input = Buffer.from(await workbook.xlsx.writeBuffer())
    const preview = await previewVSLWorkbookImport(req, input)
    expect(preview.canApply).toBe(true)
    expect(preview.summary.update).toBe(1)
    expect(preview.summary.error).toBe(0)
  })

  it('rejects formula cells in an importable workbook', async () => {
    const req = requestMock()
    const workbook = await loadWorkbook(await createVSLWorkbook(req, '2026–2027', 'data-exchange'))
    workbook.getWorksheet('Students')!.getCell('D5').value = { formula: '1+1', result: 2 }
    const input = Buffer.from(await workbook.xlsx.writeBuffer())
    await expect(previewVSLWorkbookImport(req, input)).rejects.toThrow('Formula cells')
  })

  it('rejects a hidden ID that was not part of the exported school year', async () => {
    const req = requestMock()
    const workbook = await loadWorkbook(await createVSLWorkbook(req, '2026–2027', 'data-exchange'))
    workbook.getWorksheet('Students')!.getCell('A5').value = 999
    const input = Buffer.from(await workbook.xlsx.writeBuffer())
    const preview = await previewVSLWorkbookImport(req, input)
    expect(preview.canApply).toBe(false)
    expect(preview.summary.error).toBe(1)
    expect(preview.items.find((item) => item.action === 'error')?.message).toContain(
      'outside the workbook school year',
    )
  })
})
