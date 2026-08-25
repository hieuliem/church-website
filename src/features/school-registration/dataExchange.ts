import { createHash } from 'node:crypto'

import ExcelJS, { type Cell, type Row, type Worksheet } from 'exceljs'
import { commitTransaction, initTransaction, killTransaction, type PayloadRequest } from 'payload'

import type {
  SchoolClass,
  SchoolEnrollment,
  SchoolFamily,
  SchoolStaff,
  SchoolStudent,
} from '@/payload-types'

export type VSLExportScope = 'data-exchange' | 'emergency-roster' | 'minimal-roster'

const FORMAT = 'chung-nhan-vsl-school-data'
const VERSION = 1
const HEADER_ROW = 4
const FIRST_DATA_ROW = 5

type SchoolData = {
  classes: SchoolClass[]
  enrollments: SchoolEnrollment[]
  families: SchoolFamily[]
  staff: SchoolStaff[]
  students: SchoolStudent[]
}

const FAMILY_COLUMNS = [
  ['Record ID', 'id'],
  ['Parish Family ID', 'parishFamilyID'],
  ['Status', 'status'],
  ['Address', 'address'],
  ['Emergency Contact', 'emergencyContactName'],
  ['Emergency Phone', 'emergencyContactPhone'],
  ['Father / Guardian', 'fatherName'],
  ['Father Phone', 'fatherPhone'],
  ['Father Email', 'fatherEmail'],
  ['Mother / Guardian', 'motherName'],
  ['Mother Phone', 'motherPhone'],
  ['Mother Email', 'motherEmail'],
] as const

const STUDENT_COLUMNS = [
  ['Record ID', 'id'],
  ['Family Record ID', 'familyID'],
  ['Active', 'active'],
  ['Student Name', 'studentName'],
  ['Baptismal Name', 'baptismalName'],
  ['Date of Birth', 'dateOfBirth'],
  ['Baptism Date', 'baptismDate'],
  ['Baptism Church', 'baptismChurch'],
  ['First Communion', 'firstCommunion'],
  ['Allergies / Medical Notes', 'allergies'],
] as const

const ENROLLMENT_COLUMNS = [
  ['Record ID', 'id'],
  ['Family Record ID', 'familyID'],
  ['Student Record ID', 'studentID'],
  ['Reference', 'reference'],
  ['Registration Status', 'registrationStatus'],
  ['School Year', 'schoolYear'],
  ['Previous Catechism', 'previousCatechismClass'],
  ['Requested Catechism', 'requestedCatechismClass'],
  ['Previous Vietnamese', 'previousVietnameseClass'],
  ['Confirmed Catechism', 'catechismClassName'],
  ['Confirmed Vietnamese', 'vietnameseClassName'],
  ['Program', 'program'],
  ['Child Order', 'childOrder'],
  ['Expected Tuition', 'expectedTuition'],
  ['Payment Status', 'paymentStatus'],
  ['Payment Method', 'paymentMethod'],
  ['Check Number', 'checkNumber'],
  ['Amount Paid', 'amountPaid'],
  ['Payment Received', 'paymentReceivedAt'],
  ['Certificates Required', 'certificatesRequired'],
  ['Certificates Verified', 'certificatesVerified'],
  ['Staff Notes', 'staffNotes'],
] as const

const FAMILY_EDITABLE = new Set([
  'address',
  'emergencyContactName',
  'emergencyContactPhone',
  'fatherName',
  'fatherPhone',
  'fatherEmail',
  'motherName',
  'motherPhone',
  'motherEmail',
])
const STUDENT_EDITABLE = new Set([
  'active',
  'studentName',
  'baptismalName',
  'dateOfBirth',
  'baptismDate',
  'baptismChurch',
  'firstCommunion',
  'allergies',
])
const ENROLLMENT_EDITABLE = new Set([
  'registrationStatus',
  'previousCatechismClass',
  'requestedCatechismClass',
  'previousVietnameseClass',
  'program',
  'childOrder',
  'paymentStatus',
  'paymentMethod',
  'checkNumber',
  'amountPaid',
  'paymentReceivedAt',
  'certificatesRequired',
  'certificatesVerified',
  'staffNotes',
])

function relationID(value: unknown): string {
  if (value && typeof value === 'object' && 'id' in value) return String(value.id)
  return String(value ?? '')
}

function day(value: unknown): string {
  return typeof value === 'string' ? value.slice(0, 10) : ''
}

function plain(value: unknown): string | number | boolean | null {
  if (value === undefined || value === null || value === '') return null
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean')
    return value
  return String(value)
}

function excelValue(value: unknown): string | number | boolean | null {
  const candidate = plain(value)
  if (typeof candidate === 'string' && /^[=+\-@]/.test(candidate)) return `'${candidate}`
  return candidate
}

async function loadSchoolData(
  req: PayloadRequest,
  schoolYear: string,
  classID?: string,
): Promise<SchoolData> {
  const enrollments = await req.payload.find({
    collection: 'school-enrollments',
    depth: 0,
    limit: 2000,
    pagination: false,
    overrideAccess: true,
    req,
    sort: 'reference',
    where: classID
      ? {
          and: [
            { schoolYear: { equals: schoolYear } },
            {
              or: [
                { catechismClass: { equals: classID } },
                { vietnameseClass: { equals: classID } },
              ],
            },
          ],
        }
      : { schoolYear: { equals: schoolYear } },
  })
  const familyIDs = new Set(enrollments.docs.map((entry) => relationID(entry.family)))
  const studentIDs = new Set(enrollments.docs.map((entry) => relationID(entry.student)))
  const [families, students, classes, staff] = await Promise.all([
    req.payload.find({
      collection: 'school-families',
      depth: 0,
      limit: 2000,
      pagination: false,
      overrideAccess: true,
      req,
    }),
    req.payload.find({
      collection: 'school-students',
      depth: 0,
      limit: 3000,
      pagination: false,
      overrideAccess: true,
      req,
    }),
    req.payload.find({
      collection: 'school-classes',
      depth: 0,
      limit: 500,
      pagination: false,
      overrideAccess: true,
      req,
      where: { schoolYear: { equals: schoolYear } },
    }),
    req.payload.find({
      collection: 'school-staff',
      depth: 0,
      limit: 1000,
      pagination: false,
      overrideAccess: true,
      req,
    }),
  ])
  return {
    classes: classes.docs,
    enrollments: enrollments.docs,
    families: families.docs.filter((entry) => familyIDs.has(String(entry.id))),
    staff: staff.docs,
    students: students.docs.filter((entry) => studentIDs.has(String(entry.id))),
  }
}

function styleSheet(
  sheet: Worksheet,
  title: string,
  subtitle: string,
  columns: readonly (readonly [string, string])[],
) {
  sheet.views = [{ showGridLines: false, state: 'frozen', ySplit: HEADER_ROW }]
  sheet.mergeCells(1, 1, 1, columns.length)
  sheet.getCell(1, 1).value = title
  sheet.getCell(1, 1).font = {
    bold: true,
    color: { argb: 'FFFFFFFF' },
    name: 'Aptos Display',
    size: 20,
  }
  sheet.getCell(1, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF143B4A' } }
  sheet.getCell(1, 1).alignment = { vertical: 'middle' }
  sheet.getRow(1).height = 34
  sheet.mergeCells(2, 1, 2, columns.length)
  sheet.getCell(2, 1).value = subtitle
  sheet.getCell(2, 1).font = { color: { argb: 'FF4A5A60' }, italic: true, name: 'Aptos', size: 10 }
  sheet.getRow(HEADER_ROW).values = columns.map(([label]) => label)
  sheet.getRow(HEADER_ROW).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, name: 'Aptos', size: 10 }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF9A6A2B' } }
    cell.alignment = { wrapText: true, vertical: 'middle' }
  })
  sheet.getRow(HEADER_ROW).height = 32
  sheet.autoFilter = {
    from: { row: HEADER_ROW, column: 1 },
    to: { row: HEADER_ROW, column: columns.length },
  }
  columns.forEach(([label], index) => {
    sheet.getColumn(index + 1).width = Math.min(34, Math.max(13, label.length + 3))
    if (label.includes('Email')) sheet.getColumn(index + 1).width = 26
    if (label === 'Address' || label.includes('Notes')) sheet.getColumn(index + 1).width = 30
    if (label.includes('Record ID')) sheet.getColumn(index + 1).hidden = true
  })
}

function addRows(
  sheet: Worksheet,
  columns: readonly (readonly [string, string])[],
  records: object[],
) {
  for (const record of records) {
    const values = record as Record<string, unknown>
    const row = sheet.addRow(columns.map(([, key]) => excelValue(values[key])))
    row.eachCell((cell) => {
      cell.alignment = { vertical: 'top', wrapText: true }
      cell.font = { name: 'Aptos', size: 10 }
      cell.border = { bottom: { style: 'hair', color: { argb: 'FFD9E0E2' } } }
    })
  }
}

function addInstructions(workbook: ExcelJS.Workbook, schoolYear: string) {
  const sheet = workbook.addWorksheet('Instructions', { views: [{ showGridLines: false }] })
  sheet.columns = [{ width: 28 }, { width: 92 }]
  const rows = [
    ['VSL SCHOOL DATA EXCHANGE', `School year ${schoolYear}`],
    ['Purpose', 'A controlled round-trip workbook for authorized VSL school staff.'],
    [
      'Safe editing',
      'Edit existing rows only. Keep hidden Record ID columns and sheet names unchanged.',
    ],
    [
      'Import behavior',
      'The importer previews every difference. It never creates or deletes a family, student, or enrollment.',
    ],
    [
      'Sensitive data',
      'Store this workbook only in an approved restricted location and delete working copies when finished.',
    ],
    [
      'Not editable',
      'Family/status identity, student-family links, enrollment reference/year, tuition calculation, signatures, and consent evidence remain managed by the secure portal/Admin.',
    ],
  ]
  rows.forEach((values, index) => {
    const row = sheet.addRow(values)
    row.height = index === 0 ? 34 : 44
    row.getCell(1).font = {
      bold: true,
      color: { argb: index === 0 ? 'FFFFFFFF' : 'FF143B4A' },
      size: index === 0 ? 18 : 11,
    }
    row.getCell(2).alignment = { vertical: 'top', wrapText: true }
    if (index === 0)
      row.eachCell((cell) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF143B4A' } }
        cell.font = { ...cell.font, color: { argb: 'FFFFFFFF' } }
      })
  })
}

export async function createVSLWorkbook(
  req: PayloadRequest,
  schoolYear: string,
  scope: VSLExportScope,
  classID?: string,
): Promise<Buffer & { recordCount: number }> {
  if (classID && scope !== 'minimal-roster') {
    throw new Error('A single-class export is available only for the minimal roster.')
  }
  const data = await loadSchoolData(req, schoolYear, classID)
  const familyByID = new Map(data.families.map((entry) => [String(entry.id), entry]))
  const studentByID = new Map(data.students.map((entry) => [String(entry.id), entry]))
  const classByID = new Map(data.classes.map((entry) => [String(entry.id), entry]))
  const staffByID = new Map(data.staff.map((entry) => [String(entry.id), entry]))
  const selectedClass = classID ? classByID.get(classID) : undefined
  if (classID && !selectedClass) throw new Error('The selected class was not found for this year.')
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'CHỨNG NHÂN · VSL School'
  workbook.created = new Date()

  if (scope === 'minimal-roster' || scope === 'emergency-roster') {
    const columns =
      scope === 'minimal-roster'
        ? ([
            ['Student Name', 'studentName'],
            ['Confirmed Catechism', 'catechismClassName'],
            ['Confirmed Vietnamese', 'vietnameseClassName'],
            ['Program', 'program'],
            ['Registration Status', 'registrationStatus'],
          ] as const)
        : ([
            ['Student Name', 'studentName'],
            ['Confirmed Catechism', 'catechismClassName'],
            ['Confirmed Vietnamese', 'vietnameseClassName'],
            ['Allergies / Medical Notes', 'allergies'],
            ['Emergency Contact', 'emergencyContactName'],
            ['Emergency Phone', 'emergencyContactPhone'],
            ['Father / Guardian', 'fatherName'],
            ['Father Phone', 'fatherPhone'],
            ['Mother / Guardian', 'motherName'],
            ['Mother Phone', 'motherPhone'],
          ] as const)
    const sheet = workbook.addWorksheet(
      scope === 'minimal-roster' ? 'Everyday Roster' : 'Emergency Roster',
    )
    styleSheet(
      sheet,
      scope === 'minimal-roster'
        ? `VSL Everyday Roster${selectedClass ? ` · ${selectedClass.className}` : ''}`
        : 'VSL Restricted Emergency Roster',
      [
        schoolYear,
        selectedClass?.leadTeacher
          ? `Teacher: ${staffByID.get(relationID(selectedClass.leadTeacher))?.displayName || 'Not assigned'}`
          : '',
        `Generated ${new Date().toLocaleDateString('en-US')}`,
      ]
        .filter(Boolean)
        .join(' · '),
      columns,
    )
    sheet.getColumn(1).hidden = false
    const records = data.enrollments
      .map((enrollment) => {
        const student = studentByID.get(relationID(enrollment.student)) || {}
        const family = familyByID.get(relationID(enrollment.family)) || {}
        return {
          ...enrollment,
          ...family,
          ...student,
          catechismClassName: classByID.get(relationID(enrollment.catechismClass))?.className || '',
          vietnameseClassName:
            classByID.get(relationID(enrollment.vietnameseClass))?.className || '',
        } as Record<string, unknown>
      })
      .sort(
        (a, b) =>
          String(a.catechismClassName || a.vietnameseClassName || '').localeCompare(
            String(b.catechismClassName || b.vietnameseClassName || ''),
          ) || String(a.studentName || '').localeCompare(String(b.studentName || ''), 'vi'),
      )
    addRows(sheet, columns, records)
  } else {
    addInstructions(workbook, schoolYear)
    const families = workbook.addWorksheet('Families')
    styleSheet(
      families,
      'VSL Families',
      `${schoolYear} · Authorized school data exchange`,
      FAMILY_COLUMNS,
    )
    addRows(families, FAMILY_COLUMNS, data.families)

    const students = workbook.addWorksheet('Students')
    styleSheet(
      students,
      'VSL Students',
      `${schoolYear} · Authorized school data exchange`,
      STUDENT_COLUMNS,
    )
    addRows(
      students,
      STUDENT_COLUMNS,
      data.students.map((entry) => ({
        ...entry,
        familyID: relationID(entry.family),
        dateOfBirth: day(entry.dateOfBirth),
        baptismDate: day(entry.baptismDate),
      })),
    )

    const enrollments = workbook.addWorksheet('Enrollments')
    styleSheet(
      enrollments,
      'VSL Enrollments',
      `${schoolYear} · Authorized school data exchange`,
      ENROLLMENT_COLUMNS,
    )
    addRows(
      enrollments,
      ENROLLMENT_COLUMNS,
      data.enrollments.map((entry) => ({
        ...entry,
        catechismClassName: classByID.get(relationID(entry.catechismClass))?.className || '',
        familyID: relationID(entry.family),
        studentID: relationID(entry.student),
        vietnameseClassName: classByID.get(relationID(entry.vietnameseClass))?.className || '',
        paymentReceivedAt: day(entry.paymentReceivedAt),
      })),
    )

    const metadata = workbook.addWorksheet('_VSL_METADATA', { state: 'veryHidden' })
    metadata.addRows([
      ['format', FORMAT],
      ['version', VERSION],
      ['schoolYear', schoolYear],
      ['scope', scope],
    ])
  }

  const recordCount =
    scope === 'data-exchange'
      ? data.families.length + data.students.length + data.enrollments.length
      : data.enrollments.length
  return Object.assign(Buffer.from(await workbook.xlsx.writeBuffer()), { recordCount })
}

type ImportAction = 'error' | 'skip' | 'update'
export type VSLImportItem = {
  action: ImportAction
  label: string
  message: string
  row: number
  sheet: string
}
export type VSLImportPreview = {
  canApply: boolean
  items: VSLImportItem[]
  summary: Record<ImportAction, number>
  workbook: { schoolYear: string; version: number }
  applied?: { updated: number }
}
type Operation = {
  collection: 'school-enrollments' | 'school-families' | 'school-students'
  data: Record<string, unknown>
  id: string
}

function cellText(cell: Cell): string {
  const value = cell.value
  if (value && typeof value === 'object' && ('formula' in value || 'sharedFormula' in value))
    throw new Error('Formula cells are not allowed in a VSL data workbook.')
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  return cell.text.trim().replace(/^'(?=[=+\-@])/, '')
}

function headerMap(sheet: Worksheet) {
  const result = new Map<string, number>()
  sheet.getRow(HEADER_ROW).eachCell((cell, column) => result.set(cellText(cell), column))
  return result
}

function parseCell(
  row: Row,
  headers: Map<string, number>,
  label: string,
  current: unknown,
): unknown {
  const column = headers.get(label)
  if (!column) throw new Error(`The “${label}” column is missing.`)
  const cell = row.getCell(column)
  const text = cellText(cell)
  if (typeof current === 'boolean') return /^(true|yes|1)$/i.test(text)
  if (typeof current === 'number') return text === '' ? null : Number(text)
  return text || null
}

function comparable(value: unknown): unknown {
  if (value === undefined || value === null || value === '') return null
  if (typeof value === 'string') return value.trim()
  return value
}

function comparableField(key: string, value: unknown): unknown {
  if (['baptismDate', 'dateOfBirth', 'paymentReceivedAt'].includes(key)) return day(value)
  return comparable(value)
}

async function prepareVSLImport(req: PayloadRequest, input: Buffer) {
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(input)
  const metadata = workbook.getWorksheet('_VSL_METADATA')
  const meta = new Map<string, string>()
  metadata?.eachRow((row) => meta.set(cellText(row.getCell(1)), cellText(row.getCell(2))))
  if (
    meta.get('format') !== FORMAT ||
    Number(meta.get('version')) !== VERSION ||
    meta.get('scope') !== 'data-exchange'
  )
    throw new Error(
      'This is not a current CHỨNG NHÂN VSL Data Exchange workbook. Export a fresh copy first.',
    )
  const schoolYear = meta.get('schoolYear') || ''
  if (!/^20\d{2}[-–]20\d{2}$/.test(schoolYear))
    throw new Error('The workbook school year is invalid.')

  const schoolData = await loadSchoolData(req, schoolYear)
  const allowedIDs = {
    'school-enrollments': new Set(schoolData.enrollments.map((entry) => String(entry.id))),
    'school-families': new Set(schoolData.families.map((entry) => String(entry.id))),
    'school-students': new Set(schoolData.students.map((entry) => String(entry.id))),
  }

  const specs = [
    {
      sheet: 'Families',
      collection: 'school-families' as const,
      columns: FAMILY_COLUMNS,
      editable: FAMILY_EDITABLE,
    },
    {
      sheet: 'Students',
      collection: 'school-students' as const,
      columns: STUDENT_COLUMNS,
      editable: STUDENT_EDITABLE,
    },
    {
      sheet: 'Enrollments',
      collection: 'school-enrollments' as const,
      columns: ENROLLMENT_COLUMNS,
      editable: ENROLLMENT_EDITABLE,
    },
  ]
  const items: VSLImportItem[] = []
  const operations: Operation[] = []
  const seenIDs = new Set<string>()
  for (const spec of specs) {
    const sheet = workbook.getWorksheet(spec.sheet)
    if (!sheet) throw new Error(`The “${spec.sheet}” sheet is missing.`)
    if (sheet.rowCount > 3005) throw new Error(`The “${spec.sheet}” sheet contains too many rows.`)
    const headers = headerMap(sheet)
    for (let rowNumber = FIRST_DATA_ROW; rowNumber <= sheet.rowCount; rowNumber += 1) {
      const row = sheet.getRow(rowNumber)
      const idColumn = headers.get('Record ID')
      if (!idColumn) throw new Error('The hidden Record ID column is missing.')
      const id = cellText(row.getCell(idColumn))
      if (!id) continue
      const identity = `${spec.collection}:${id}`
      if (!allowedIDs[spec.collection].has(id)) {
        items.push({
          action: 'error',
          label: id,
          message: 'This record is outside the workbook school year or was not in the export.',
          row: rowNumber,
          sheet: spec.sheet,
        })
        continue
      }
      if (seenIDs.has(identity)) {
        items.push({
          action: 'error',
          label: id,
          message: 'This hidden Record ID appears more than once.',
          row: rowNumber,
          sheet: spec.sheet,
        })
        continue
      }
      seenIDs.add(identity)
      let current: Record<string, unknown>
      try {
        current = (await req.payload.findByID({
          collection: spec.collection,
          id,
          depth: 0,
          overrideAccess: true,
          req,
        })) as unknown as Record<string, unknown>
      } catch {
        items.push({
          action: 'error',
          label: id,
          message: 'This hidden Record ID no longer exists.',
          row: rowNumber,
          sheet: spec.sheet,
        })
        continue
      }
      if (spec.collection === 'school-enrollments' && current.schoolYear !== schoolYear) {
        items.push({
          action: 'error',
          label: String(current.reference || id),
          message: 'This enrollment belongs to a different school year.',
          row: rowNumber,
          sheet: spec.sheet,
        })
        continue
      }
      const data: Record<string, unknown> = {}
      for (const [label, key] of spec.columns) {
        if (!spec.editable.has(key)) continue
        const next = parseCell(row, headers, label, current[key])
        if (
          JSON.stringify(comparableField(key, next)) !==
          JSON.stringify(comparableField(key, current[key]))
        )
          data[key] = next
      }
      const label = String(current.studentName || current.parishFamilyID || current.reference || id)
      if (Object.keys(data).length) {
        operations.push({ collection: spec.collection, data, id })
        items.push({
          action: 'update',
          label,
          message: `${Object.keys(data).length} field${Object.keys(data).length === 1 ? '' : 's'} will be updated.`,
          row: rowNumber,
          sheet: spec.sheet,
        })
      } else
        items.push({
          action: 'skip',
          label,
          message: 'No changes detected.',
          row: rowNumber,
          sheet: spec.sheet,
        })
    }
  }
  const summary = { error: 0, skip: 0, update: 0 }
  items.forEach((item) => {
    summary[item.action] += 1
  })
  return {
    operations,
    preview: {
      canApply: summary.error === 0 && summary.update > 0,
      items,
      summary,
      workbook: { schoolYear, version: VERSION },
    } satisfies VSLImportPreview,
  }
}

export async function previewVSLWorkbookImport(req: PayloadRequest, input: Buffer) {
  return (await prepareVSLImport(req, input)).preview
}

export async function applyVSLWorkbookImport(
  req: PayloadRequest,
  input: Buffer,
  beforeCommit?: (result: VSLImportPreview & { applied: { updated: number } }) => Promise<void>,
) {
  const prepared = await prepareVSLImport(req, input)
  if (!prepared.preview.canApply)
    throw new Error(
      prepared.preview.summary.error
        ? 'Resolve workbook errors before importing.'
        : 'No changes were found.',
    )
  const started = await initTransaction(req)
  try {
    for (const operation of prepared.operations) {
      await req.payload.update({
        collection: operation.collection,
        id: operation.id,
        data: operation.data,
        overrideAccess: true,
        req,
      })
    }
    const result = { ...prepared.preview, applied: { updated: prepared.operations.length } }
    if (beforeCommit) await beforeCommit(result)
    if (started) await commitTransaction(req)
    return result
  } catch (error) {
    if (started) await killTransaction(req)
    throw error
  }
}

export function fingerprintVSLWorkbook(input: Buffer): string {
  return createHash('sha256').update(input).digest('hex')
}
