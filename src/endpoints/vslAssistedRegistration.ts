import { randomUUID } from 'node:crypto'
import { commitTransaction, initTransaction, killTransaction, type Endpoint } from 'payload'

import { canUseSchoolDataTools } from '@/access/roles'
import { recordVSLSchoolAudit } from '@/features/school-registration/audit'
import {
  createVSLSchoolFamilyID,
  isVSLFamilyRegistrationType,
} from '@/features/school-registration/familyIdentity'
import {
  VSL_AFFIRMATION_VERSION,
  getVSLExpectedTuition,
  getVSLTuitionOrder,
  isVSLProgram,
  VSL_SCHOOL_YEAR,
} from '@/features/school-registration/tuition'

type AssistedRegistrationBody = Record<string, unknown>
type VSLRequest = Parameters<Endpoint['handler']>[0]

function getString(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function getBoolean(value: unknown): boolean {
  return value === true || value === 'true'
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function getDate(value: unknown): string | undefined {
  const date = getString(value, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return undefined

  const parsed = new Date(`${date}T12:00:00.000Z`)

  return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date
    ? undefined
    : parsed.toISOString()
}

function createVSLReference(): string {
  return `VSL-${VSL_SCHOOL_YEAR.slice(0, 4)}-${randomUUID()
    .replaceAll('-', '')
    .slice(0, 12)
    .toUpperCase()}`
}

async function readBody(req: VSLRequest): Promise<AssistedRegistrationBody | null> {
  if (!req.json) return null

  try {
    const value = (await req.json()) as unknown

    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as AssistedRegistrationBody)
      : null
  } catch {
    return null
  }
}

export const vslAssistedRegistrationEndpoint: Endpoint = {
  path: '/vsl-assisted-registration',
  method: 'post',

  handler: async (req) => {
    if (!canUseSchoolDataTools(req)) {
      return Response.json({ message: 'School Manager access required.' }, { status: 403 })
    }

    if (!req.user?.id) {
      return Response.json(
        { message: 'An authenticated school account is required.' },
        { status: 401 },
      )
    }

    const body = await readBody(req)

    if (!body) {
      return Response.json({ message: 'Invalid request.' }, { status: 400 })
    }

    const familyRegistrationType = body.familyRegistrationType

    if (!isVSLFamilyRegistrationType(familyRegistrationType)) {
      return Response.json({ message: 'Choose a valid family registration type.' }, { status: 400 })
    }

    const parishFamilyID = getString(body.parishFamilyID, 80).toUpperCase()

    if (familyRegistrationType === 'parish') {
      if (!parishFamilyID) {
        return Response.json(
          { message: 'Parish Family ID is required for a registered parish family.' },
          { status: 400 },
        )
      }

      const existing = await req.payload.find({
        collection: 'school-families',
        depth: 0,
        limit: 1,
        overrideAccess: true,
        req,
        where: {
          parishFamilyID: { equals: parishFamilyID },
        },
      })

      if (existing.totalDocs > 0) {
        return Response.json(
          {
            code: 'FAMILY_ALREADY_EXISTS',
            familyID: existing.docs[0]?.id,
            schoolFamilyID: existing.docs[0]?.schoolFamilyID,
            message:
              'A VSL family already exists for this Parish Family ID. Open the existing family record instead of creating a duplicate.',
          },
          { status: 409 },
        )
      }
    }

    const address = getString(body.address, 500)
    const emergencyContactName = getString(body.emergencyContactName, 160)
    const emergencyContactPhone = getString(body.emergencyContactPhone, 40)

    const fatherName = getString(body.fatherName, 160)
    const fatherPhone = getString(body.fatherPhone, 40)
    const fatherEmail = getString(body.fatherEmail, 254).toLowerCase()

    const motherName = getString(body.motherName, 160)
    const motherPhone = getString(body.motherPhone, 40)
    const motherEmail = getString(body.motherEmail, 254).toLowerCase()

    if (
      !address ||
      !(fatherName || motherName) ||
      !emergencyContactName ||
      !emergencyContactPhone ||
      (fatherEmail && !isEmail(fatherEmail)) ||
      (motherEmail && !isEmail(motherEmail))
    ) {
      return Response.json(
        {
          message: 'Please complete the required household, parent, and emergency contact fields.',
        },
        { status: 400 },
      )
    }

    const studentName = getString(body.studentName, 160)
    const dateOfBirth = getDate(body.dateOfBirth)
    const program = body.program
    const parentSignatureName = getString(body.parentSignatureName, 160)

    if (
      !studentName ||
      !dateOfBirth ||
      !isVSLProgram(program) ||
      !getBoolean(body.affirmationAccepted) ||
      !parentSignatureName
    ) {
      return Response.json(
        {
          message: 'Please complete the required student, program, and parent affirmation fields.',
        },
        { status: 400 },
      )
    }

    const assistanceNote = getString(body.assistanceNote, 1000)
    const assistedAt = new Date().toISOString()
    const transactionStarted = await initTransaction(req)

    try {
      const family = await req.payload.create({
        collection: 'school-families',
        overrideAccess: true,
        req,
        data: {
          schoolFamilyID: createVSLSchoolFamilyID(),

          familyRegistrationType,
          parishFamilyID: familyRegistrationType === 'parish' ? parishFamilyID : null,

          registrationSource: 'staff-assisted',
          assistedBy: req.user.id,
          assistedAt,
          assistanceNote: assistanceNote || undefined,

          status: 'pending-review',

          address,
          emergencyContactName,
          emergencyContactPhone,

          fatherName: fatherName || undefined,
          fatherPhone: fatherPhone || undefined,
          fatherEmail: fatherEmail || undefined,

          motherName: motherName || undefined,
          motherPhone: motherPhone || undefined,
          motherEmail: motherEmail || undefined,

          // Important:
          // an email may be recorded, but it is NOT verified by staff entry.
          verifiedParentEmail: undefined,
          emailVerifiedAt: undefined,
        },
      })

      const siblings = await req.payload.count({
        collection: 'school-students',
        overrideAccess: true,
        req,
        where: {
          family: { equals: family.id },
        },
      })

      const student = await req.payload.create({
        collection: 'school-students',
        overrideAccess: true,
        req,
        data: {
          family: family.id,
          siblingOrder: siblings.totalDocs + 1,
          active: true,
          studentName,
          baptismalName: getString(body.baptismalName, 120) || undefined,
          dateOfBirth,
          baptismDate: getDate(body.baptismDate),
          baptismChurch: getString(body.baptismChurch, 200) || undefined,
          firstCommunion: getBoolean(body.firstCommunion),
          allergies: getString(body.allergies, 1000) || undefined,
        },
      })

      const childOrder = getVSLTuitionOrder(student.siblingOrder)
      const expectedTuition = getVSLExpectedTuition(program, childOrder) ?? 0

      const enrollment = await req.payload.create({
        collection: 'school-enrollments',
        overrideAccess: true,
        req,
        data: {
          family: family.id,
          student: student.id,
          schoolYear: VSL_SCHOOL_YEAR,

          previousCatechismClass: getString(body.previousCatechismClass, 120) || undefined,

          requestedCatechismClass: getString(body.requestedCatechismClass, 120) || undefined,

          previousVietnameseClass: getString(body.previousVietnameseClass, 120) || undefined,

          program,
          childOrder,
          expectedTuition,

          affirmationAccepted: true,
          affirmationAcceptedAt: assistedAt,
          affirmationVersion: VSL_AFFIRMATION_VERSION,
          parentSignatureName,

          reference: createVSLReference(),
          registrationStatus: 'new',
          paymentStatus: 'unpaid',
        },
      })

      await recordVSLSchoolAudit(req, {
        action: 'assisted-registration-create',
        recordsAffected: 1,
        schoolYear: VSL_SCHOOL_YEAR,
        scope: 'family-registration',
        summary: `Staff-assisted registration created for family ${family.schoolFamilyID} and enrollment ${enrollment.reference}.`,
      })

      if (transactionStarted) {
        await commitTransaction(req)
      }

      return Response.json(
        {
          assistedRegistration: true,
          emailVerified: false,
          familyID: family.id,
          schoolFamilyID: family.schoolFamilyID,
          enrollmentID: enrollment.id,
          reference: enrollment.reference,
          expectedTuition,
          pendingReview: true,
          message:
            'Staff-assisted registration created. Parent portal access remains unavailable until the parent email is independently verified.',
        },
        { status: 201 },
      )
    } catch (error) {
      if (transactionStarted) {
        await killTransaction(req)
      }

      req.payload.logger.error({
        err: error,
        msg: 'VSL assisted registration could not be stored.',
      })

      return Response.json(
        {
          message:
            error instanceof Error
              ? error.message
              : 'The assisted registration could not be saved.',
        },
        { status: 400 },
      )
    }
  },
}
