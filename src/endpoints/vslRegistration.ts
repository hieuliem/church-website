import escapeHTML from 'escape-html'
import { randomUUID } from 'node:crypto'
import { commitTransaction, initTransaction, killTransaction, type Endpoint } from 'payload'

import {
  consumeVSLRateLimit,
  hasAllowedVSLOrigin,
  privateJSON,
  pruneVSLRateLimitAttempts,
} from '@/features/school-registration/endpointSecurity'
import {
  createVSLSchoolFamilyID,
  isVSLFamilyRegistrationType,
  type VSLFamilyRegistrationType,
} from '@/features/school-registration/familyIdentity'
import { isSameVerifiedVSLFamilyClaim } from '@/features/school-registration/familyReview'
import { getAuthenticatedVSLFamily } from '@/features/school-registration/portalServer'
import { getVSLPublicURL } from '@/features/school-registration/publicURL'
import {
  createVSLOpaqueToken,
  hashVSLAccessToken,
  VSL_MAGIC_LINK_MINUTES,
} from '@/features/school-registration/portalSession'
import {
  VSL_AFFIRMATION_VERSION,
  getVSLExpectedTuition,
  getVSLTuitionOrder,
  isVSLProgram,
  VSL_SCHOOL_YEAR,
} from '@/features/school-registration/tuition'
import type { SchoolFamily } from '@/payload-types'

type RegistrationRequestBody = Record<string, unknown>
type VSLRequest = Parameters<Endpoint['handler']>[0]
type AuthenticatedFamily = Awaited<ReturnType<typeof getAuthenticatedVSLFamily>>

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
  return `VSL-${VSL_SCHOOL_YEAR.slice(0, 4)}-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`
}

function relationID(value: unknown): number | string | null {
  if (typeof value === 'number' || typeof value === 'string') return value
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as { id?: unknown }).id
    return typeof id === 'number' || typeof id === 'string' ? id : null
  }
  return null
}

async function readBody(req: VSLRequest): Promise<RegistrationRequestBody | null> {
  if (!req.json) return null
  try {
    const value = (await req.json()) as unknown
    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as RegistrationRequestBody)
      : null
  } catch {
    return null
  }
}

function getCommonRegistration(body: RegistrationRequestBody) {
  const studentName = getString(body.studentName, 160)
  const dateOfBirth = getDate(body.dateOfBirth)
  const parentSignatureName = getString(body.parentSignatureName, 160)
  const program = body.program

  if (
    !studentName ||
    !dateOfBirth ||
    !isVSLProgram(program) ||
    !getBoolean(body.affirmationAccepted) ||
    !parentSignatureName
  ) {
    return null
  }

  return { dateOfBirth, parentSignatureName, program, studentName }
}

function getNewFamilyRegistration(body: RegistrationRequestBody) {
  const common = getCommonRegistration(body)
  if (!common) return null

  const familyRegistrationType = body.familyRegistrationType
  if (!isVSLFamilyRegistrationType(familyRegistrationType)) return null
  const parishFamilyID = getString(body.parishFamilyID, 80).toUpperCase()
  const address = getString(body.address, 500)
  const fatherName = getString(body.fatherName, 160)
  const fatherPhone = getString(body.fatherPhone, 40)
  const fatherEmail = getString(body.fatherEmail, 254).toLowerCase()
  const motherName = getString(body.motherName, 160)
  const motherPhone = getString(body.motherPhone, 40)
  const motherEmail = getString(body.motherEmail, 254).toLowerCase()
  const emergencyContactName = getString(body.emergencyContactName, 160)
  const emergencyContactPhone = getString(body.emergencyContactPhone, 40)

  if (
    (familyRegistrationType === 'parish' && !parishFamilyID) ||
    !address ||
    !(fatherName || motherName) ||
    !(isEmail(fatherEmail) || isEmail(motherEmail)) ||
    (fatherEmail && !isEmail(fatherEmail)) ||
    (motherEmail && !isEmail(motherEmail)) ||
    !emergencyContactName ||
    !emergencyContactPhone
  ) {
    return null
  }

  const registrationData: RegistrationRequestBody = {
    familyRegistrationType,
    parishFamilyID,
    address,
    fatherName,
    fatherPhone,
    fatherEmail,
    motherName,
    motherPhone,
    motherEmail,
    emergencyContactName,
    emergencyContactPhone,
    studentName: common.studentName,
    baptismalName: getString(body.baptismalName, 120),
    dateOfBirth: common.dateOfBirth.slice(0, 10),
    baptismDate: getDate(body.baptismDate)?.slice(0, 10) || '',
    baptismChurch: getString(body.baptismChurch, 200),
    firstCommunion: getBoolean(body.firstCommunion),
    allergies: getString(body.allergies, 1000),
    previousCatechismClass: getString(body.previousCatechismClass, 120),
    requestedCatechismClass: getString(body.requestedCatechismClass, 120),
    previousVietnameseClass: getString(body.previousVietnameseClass, 120),
    program: common.program,
    affirmationAccepted: true,
    parentSignatureName: common.parentSignatureName,
  }

  return {
    familyRegistrationType,
    parishFamilyID,
    registrationData,
    verificationEmail: fatherEmail || motherEmail,
  }
}

async function findExistingFamilyClaim(
  req: VSLRequest,
  registration: {
    familyRegistrationType: VSLFamilyRegistrationType
    parishFamilyID: string
  },
  verifiedEmail: string,
) {
  const matches = await req.payload.find({
    collection: 'school-families',
    depth: 0,
    limit: 10,
    overrideAccess: true,
    req,
    where: {
      and: [
        { familyRegistrationType: { equals: registration.familyRegistrationType } },
        ...(registration.familyRegistrationType === 'parish'
          ? [{ parishFamilyID: { equals: registration.parishFamilyID } }]
          : []),
        {
          verifiedParentEmail: { equals: verifiedEmail },
        },
      ],
    },
  })

  return (
    matches.docs.find((family) =>
      isSameVerifiedVSLFamilyClaim(family, registration, verifiedEmail),
    ) || null
  )
}

function existingFamilyClaimResponse(family: SchoolFamily): Response {
  if (family.status === 'pending-review') {
    return privateJSON(
      {
        code: 'PENDING_REVIEW',
        pendingReview: true,
        message:
          'This email-confirmed registration is already waiting for school review. Returning Family access will begin after approval.',
      },
      { status: 409 },
    )
  }

  if (family.status === 'inactive') {
    return privateJSON(
      {
        code: 'FAMILY_INACTIVE',
        message:
          'This family profile is inactive. Please contact the school office for assistance.',
      },
      { status: 409 },
    )
  }

  return privateJSON(
    {
      code: 'RETURNING_FAMILY',
      message: 'That family already has an active school profile. Use Returning Family securely.',
    },
    { status: 409 },
  )
}

async function existingPendingReviewResponse(
  req: VSLRequest,
  family: SchoolFamily,
): Promise<Response> {
  if (family.status !== 'pending-review') return existingFamilyClaimResponse(family)

  const enrollments = await req.payload.find({
    collection: 'school-enrollments',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    req,
    sort: '-createdAt',
    where: {
      and: [{ family: { equals: family.id } }, { schoolYear: { equals: VSL_SCHOOL_YEAR } }],
    },
  })
  const enrollment = enrollments.docs[0]
  if (!enrollment) return existingFamilyClaimResponse(family)

  return privateJSON(
    {
      expectedTuition: enrollment.expectedTuition,
      message:
        'Email confirmed. This registration is already waiting for school review and activation.',
      pendingReview: true,
      reference: enrollment.reference,
      schoolFamilyID: family.schoolFamilyID,
    },
    { status: 202 },
  )
}

async function requestNewFamilyVerification(
  req: VSLRequest,
  body: RegistrationRequestBody,
): Promise<Response> {
  const registration = getNewFamilyRegistration(body)
  if (!registration) {
    return privateJSON(
      {
        message:
          'Please complete the required household, student, program, and affirmation fields.',
      },
      { status: 400 },
    )
  }

  const existingFamily = await findExistingFamilyClaim(
    req,
    registration,
    registration.verificationEmail,
  )
  if (existingFamily) return existingFamilyClaimResponse(existingFamily)

  const now = new Date().toISOString()
  const verificationToken = createVSLOpaqueToken()
  const expiresAt = new Date(Date.now() + VSL_MAGIC_LINK_MINUTES * 60 * 1000).toISOString()

  await req.payload.delete({
    collection: 'school-registration-drafts',
    overrideAccess: true,
    where: {
      or: [
        { expiresAt: { less_than: now } },
        {
          and: [
            { familyRegistrationType: { equals: registration.familyRegistrationType } },
            { verificationEmail: { equals: registration.verificationEmail } },
            ...(registration.familyRegistrationType === 'parish'
              ? [{ parishFamilyID: { equals: registration.parishFamilyID } }]
              : []),
          ],
        },
      ],
    },
  })
  const draft = await req.payload.create({
    collection: 'school-registration-drafts',
    overrideAccess: true,
    data: {
      tokenHash: hashVSLAccessToken(verificationToken),
      familyRegistrationType: registration.familyRegistrationType,
      parishFamilyID:
        registration.familyRegistrationType === 'parish' ? registration.parishFamilyID : null,
      verificationEmail: registration.verificationEmail,
      registrationData: JSON.stringify(registration.registrationData),
      expiresAt,
    },
  })

  const verificationURL = getVSLPublicURL()
  verificationURL.hash = new URLSearchParams({ vslRegistration: verificationToken }).toString()

  if (req.payload.email.name !== 'console') {
    try {
      await req.payload.sendEmail({
        to: registration.verificationEmail,
        subject: `Confirm VSL registration · ${VSL_SCHOOL_YEAR}`,
        text: `Confirm this email address within ${VSL_MAGIC_LINK_MINUTES} minutes to create the family and student records for VSL registration:\n\n${verificationURL.toString()}\n\nIf you did not begin this registration, you may ignore this email. No school record has been created yet.`,
        html: `<div style="font-family:Arial,sans-serif;color:#222;line-height:1.6"><h1 style="font-size:22px">Confirm VSL registration</h1><p>Confirm this email address within ${VSL_MAGIC_LINK_MINUTES} minutes to create the family and student records.</p><p><a href="${escapeHTML(verificationURL.toString())}">Confirm and create registration</a></p><p style="color:#666;font-size:13px">If you did not begin this registration, you may ignore this email. No school record has been created yet.</p></div>`,
      })
    } catch (error) {
      await req.payload.delete({
        collection: 'school-registration-drafts',
        id: draft.id,
        overrideAccess: true,
      })
      req.payload.logger.error({ err: error, msg: 'VSL verification email could not be sent.' })
      return privateJSON(
        { message: 'The verification email could not be sent. Please try again.' },
        { status: 503 },
      )
    }
  }

  return privateJSON(
    {
      verificationRequired: true,
      message:
        'Please check your email and use the secure link to confirm this first registration.',
      ...(process.env.NODE_ENV === 'development'
        ? { developmentVerificationURL: verificationURL.toString() }
        : {}),
    },
    { status: 202 },
  )
}

async function saveVSLRegistration({
  authenticatedFamily,
  body,
  draftID,
  req,
}: {
  authenticatedFamily: AuthenticatedFamily
  body: RegistrationRequestBody
  draftID?: number | string
  req: VSLRequest
}): Promise<Response> {
  const common = getCommonRegistration(body)
  if (!common) {
    return privateJSON(
      { message: 'Please complete the required student, program, and affirmation fields.' },
      { status: 400 },
    )
  }

  const emergencyContactName = getString(body.emergencyContactName, 160)
  const emergencyContactPhone = getString(body.emergencyContactPhone, 40)
  let family = authenticatedFamily
  const transactionStarted = await initTransaction(req)

  try {
    if (draftID) {
      await req.payload.delete({
        collection: 'school-registration-drafts',
        id: draftID,
        overrideAccess: true,
        req,
      })
    }

    if (!family) {
      const registration = getNewFamilyRegistration(body)
      if (!registration) {
        if (transactionStarted) await killTransaction(req)
        return privateJSON(
          {
            message:
              'Please provide the Parish Family ID, address, one parent with a valid email, and emergency contact.',
          },
          { status: 400 },
        )
      }

      const existingFamily = await findExistingFamilyClaim(
        req,
        registration,
        registration.verificationEmail,
      )
      if (existingFamily) {
        const response = await existingPendingReviewResponse(req, existingFamily)
        if (transactionStarted) await commitTransaction(req)
        return response
      }

      family = await req.payload.create({
        collection: 'school-families',
        overrideAccess: true,
        req,
        data: {
          schoolFamilyID: createVSLSchoolFamilyID(),

          familyRegistrationType: registration.familyRegistrationType,
          parishFamilyID:
            registration.familyRegistrationType === 'parish' ? registration.parishFamilyID : null,

          registrationSource: 'parent',
          status: 'pending-review',

          address: getString(body.address, 500),

          emergencyContactName,
          emergencyContactPhone,

          fatherName: getString(body.fatherName, 160) || undefined,
          fatherPhone: getString(body.fatherPhone, 40) || undefined,
          fatherEmail: getString(body.fatherEmail, 254).toLowerCase() || undefined,

          motherName: getString(body.motherName, 160) || undefined,
          motherPhone: getString(body.motherPhone, 40) || undefined,
          motherEmail: getString(body.motherEmail, 254).toLowerCase() || undefined,

          verifiedParentEmail: registration.verificationEmail,
          emailVerifiedAt: new Date().toISOString(),
        },
      })
    }

    let student = null
    const requestedStudentID =
      typeof body.studentID === 'number' && Number.isFinite(body.studentID)
        ? body.studentID
        : getString(body.studentID, 100)

    if (requestedStudentID) {
      student = await req.payload.findByID({
        collection: 'school-students',
        id: requestedStudentID,
        overrideAccess: true,
        req,
      })
      if (String(relationID(student.family)) !== String(family.id)) {
        throw new Error('The selected student does not belong to this family.')
      }
    }

    if (student) {
      student = await req.payload.update({
        collection: 'school-students',
        id: student.id,
        overrideAccess: true,
        req,
        data: {
          studentName: common.studentName,
          baptismalName: getString(body.baptismalName, 120) || undefined,
          dateOfBirth: common.dateOfBirth,
          baptismDate: getDate(body.baptismDate),
          baptismChurch: getString(body.baptismChurch, 200) || undefined,
          firstCommunion: getBoolean(body.firstCommunion),
          allergies: getString(body.allergies, 1000) || undefined,
        },
      })
    } else {
      const siblings = await req.payload.count({
        collection: 'school-students',
        overrideAccess: true,
        req,
        where: { family: { equals: family.id } },
      })
      student = await req.payload.create({
        collection: 'school-students',
        overrideAccess: true,
        req,
        data: {
          family: family.id,
          siblingOrder: siblings.totalDocs + 1,
          active: true,
          studentName: common.studentName,
          baptismalName: getString(body.baptismalName, 120) || undefined,
          dateOfBirth: common.dateOfBirth,
          baptismDate: getDate(body.baptismDate),
          baptismChurch: getString(body.baptismChurch, 200) || undefined,
          firstCommunion: getBoolean(body.firstCommunion),
          allergies: getString(body.allergies, 1000) || undefined,
        },
      })
    }

    const childOrder = getVSLTuitionOrder(student.siblingOrder)
    const expectedTuition = getVSLExpectedTuition(common.program, childOrder) ?? 0
    req.context.vslPortal = true
    const currentEnrollments = await req.payload.find({
      collection: 'school-enrollments',
      limit: 1,
      overrideAccess: true,
      req,
      where: {
        and: [{ student: { equals: student.id } }, { schoolYear: { equals: VSL_SCHOOL_YEAR } }],
      },
    })
    const currentEnrollment = currentEnrollments.docs[0]
    const enrollmentData = {
      family: family.id,
      student: student.id,
      schoolYear: VSL_SCHOOL_YEAR,
      previousCatechismClass: getString(body.previousCatechismClass, 120) || undefined,
      requestedCatechismClass: getString(body.requestedCatechismClass, 120) || undefined,
      previousVietnameseClass: getString(body.previousVietnameseClass, 120) || undefined,
      program: common.program,
      childOrder,
      expectedTuition,
      affirmationAccepted: true,
      affirmationAcceptedAt: new Date().toISOString(),
      affirmationVersion: VSL_AFFIRMATION_VERSION,
      parentSignatureName: common.parentSignatureName,
    } as const

    const enrollment = currentEnrollment
      ? await req.payload.update({
          collection: 'school-enrollments',
          context: { vslPortal: true },
          id: currentEnrollment.id,
          overrideAccess: true,
          req,
          data: enrollmentData,
        })
      : await req.payload.create({
          collection: 'school-enrollments',
          context: { vslPortal: true },
          overrideAccess: true,
          req,
          data: {
            ...enrollmentData,
            reference: createVSLReference(),
            registrationStatus: 'new',
            paymentStatus: 'unpaid',
          },
        })

    if (transactionStarted) await commitTransaction(req)

    const replyTo = family.fatherEmail || family.motherEmail
    const deliveryAddress = process.env.VSL_REGISTRATION_EMAIL || 'cvmsvlschool@gmail.com'

    if (req.payload.email.name !== 'console') {
      const emailStudentName = common.studentName.replace(/[\r\n]+/g, ' ')
      const safeStudentName = escapeHTML(emailStudentName)
      const safeParentName = escapeHTML(family.fatherName || family.motherName || '')
      const safeParentContact = escapeHTML(
        [replyTo, family.fatherPhone || family.motherPhone].filter(Boolean).join(' · '),
      )
      const requiresSchoolReview = family.status === 'pending-review'
      const familyReviewMessage =
        family.familyRegistrationType === 'parish'
          ? 'Parent email confirmed; Parish Family ID requires school review before portal activation.'
          : 'Parent email confirmed; non-parish family designation requires school review before portal activation.'
      const familyIdentifierSummary = [
        `School Family ID: ${family.schoolFamilyID}`,
        family.parishFamilyID ? `Parish Family ID: ${family.parishFamilyID}` : '',
      ]
        .filter(Boolean)
        .join('\n')
      const safeSchoolFamilyID = escapeHTML(family.schoolFamilyID)
      const safeParishFamilyID = family.parishFamilyID ? escapeHTML(family.parishFamilyID) : ''
      const adminURL = requiresSchoolReview
        ? `${process.env.NEXT_PUBLIC_SERVER_URL || ''}/admin/collections/school-families/${family.id}`
        : `${process.env.NEXT_PUBLIC_SERVER_URL || ''}/admin/collections/school-enrollments/${enrollment.id}`

      try {
        await req.payload.sendEmail({
          to: deliveryAddress,
          ...(replyTo ? { replyTo } : {}),
          subject: `${requiresSchoolReview ? '[VSL Review Required]' : '[VSL Enrollment]'} ${emailStudentName} · ${enrollment.reference}`,
          text: `Enrollment: ${enrollment.reference}\n${familyIdentifierSummary}\nStudent: ${emailStudentName}\nParent: ${family.fatherName || family.motherName || ''}\nContact: ${[replyTo, family.fatherPhone || family.motherPhone].filter(Boolean).join(' · ')}\nExpected tuition: $${expectedTuition}${requiresSchoolReview ? `\n${familyReviewMessage}` : ''}\n\nReview: ${adminURL}`,
          html: `<div style="font-family:Arial,sans-serif;color:#222;line-height:1.6"><h1 style="font-size:22px">${requiresSchoolReview ? 'VSL registration requires review' : 'VSL enrollment received'}</h1><p><strong>Reference:</strong> ${enrollment.reference}<br><strong>School Family ID:</strong> ${safeSchoolFamilyID}${safeParishFamilyID ? `<br><strong>Parish Family ID:</strong> ${safeParishFamilyID}` : ''}</p><p><strong>Student:</strong> ${safeStudentName}</p><p><strong>Parent:</strong> ${safeParentName}</p><p><strong>Contact:</strong> ${safeParentContact}</p><p><strong>Expected tuition:</strong> $${expectedTuition}</p>${requiresSchoolReview ? `<p>${escapeHTML(familyReviewMessage)}</p>` : ''}<p><a href="${escapeHTML(adminURL)}">Review the protected Admin record</a></p></div>`,
        })
        if (replyTo) {
          await req.payload.sendEmail({
            to: replyTo,
            subject: `VSL enrollment received · ${enrollment.reference}`,
            text: `We received the ${VSL_SCHOOL_YEAR} enrollment for ${emailStudentName}. Reference: ${enrollment.reference}. School Family ID: ${family.schoolFamilyID}. Expected tuition: $${expectedTuition}. ${requiresSchoolReview ? 'Your email is confirmed. School staff will review and activate Returning Family access.' : 'The school will confirm placement, payment, and any required documents.'}`,
            html: `<div style="font-family:Arial,sans-serif;color:#222;line-height:1.6"><h1 style="font-size:22px">Enrollment received</h1><p>We received the ${VSL_SCHOOL_YEAR} enrollment for <strong>${safeStudentName}</strong>.</p><p><strong>Reference:</strong> ${enrollment.reference}<br><strong>School Family ID:</strong> ${safeSchoolFamilyID}<br><strong>Expected tuition:</strong> $${expectedTuition}</p><p>${requiresSchoolReview ? 'Your email is confirmed. School staff will review and activate Returning Family access.' : 'The school will confirm placement, payment, and any required documents.'}</p><p>Please retain the School Family ID for future registration.</p></div>`,
          })
        }
      } catch (error) {
        req.payload.logger.error({ err: error, msg: 'VSL enrollment email could not be sent.' })
      }
    }

    const pendingReview = family.status === 'pending-review'
    return privateJSON(
      {
        expectedTuition,
        message: pendingReview
          ? 'Email confirmed. Registration is waiting for school review and activation.'
          : currentEnrollment
            ? 'Enrollment updated.'
            : 'Enrollment received.',
        ...(pendingReview ? { pendingReview: true } : {}),
        reference: enrollment.reference,
        schoolFamilyID: family.schoolFamilyID,
      },
      pendingReview ? { status: 202 } : undefined,
    )
  } catch (error) {
    if (transactionStarted) await killTransaction(req)
    req.payload.logger.error({ err: error, msg: 'VSL enrollment could not be stored.' })
    return privateJSON(
      { message: 'The enrollment could not be saved. Please try again.' },
      { status: 500 },
    )
  }
}

async function passRegistrationRateLimit({
  identity,
  limit,
  req,
}: {
  identity: string
  limit: number
  req: VSLRequest
}): Promise<boolean> {
  await pruneVSLRateLimitAttempts(req)
  const ipAllowed = await consumeVSLRateLimit({
    identity: '*',
    limit: 40,
    purpose: 'registration',
    req,
    windowMinutes: 60,
  })
  if (!ipAllowed) return false

  return consumeVSLRateLimit({
    identity,
    limit,
    purpose: 'registration',
    req,
    windowMinutes: 60,
  })
}

export const vslRegistrationEndpoint: Endpoint = {
  path: '/vsl-registration',
  method: 'post',
  handler: async (req) => {
    if (!hasAllowedVSLOrigin(req)) {
      return privateJSON({ message: 'Invalid request.' }, { status: 403 })
    }
    const body = await readBody(req)
    if (!body) return privateJSON({ message: 'Invalid request.' }, { status: 400 })
    if (getString(body.website, 200)) return privateJSON({ message: 'Registration received.' })

    const authenticatedFamily = await getAuthenticatedVSLFamily(req)
    const parishFamilyID = getString(body.parishFamilyID, 80).toUpperCase()
    const verificationEmail = getString(body.fatherEmail || body.motherEmail, 254).toLowerCase()
    const allowed = await passRegistrationRateLimit({
      identity: authenticatedFamily
        ? `family:${authenticatedFamily.id}`
        : `new:${parishFamilyID || verificationEmail || 'empty'}`,
      limit: 20,
      req,
    })
    if (!allowed) {
      return privateJSON(
        { message: 'Too many registration attempts. Please try again later.' },
        { status: 429 },
      )
    }

    if (!authenticatedFamily) return requestNewFamilyVerification(req, body)
    return saveVSLRegistration({ authenticatedFamily, body, req })
  },
}

export const redeemVSLRegistrationEndpoint: Endpoint = {
  path: '/vsl-registration-session',
  method: 'post',
  handler: async (req) => {
    if (!hasAllowedVSLOrigin(req)) {
      return privateJSON({ message: 'Invalid request.' }, { status: 403 })
    }
    const body = await readBody(req)
    const token = getString(body?.token, 200)
    await pruneVSLRateLimitAttempts(req)
    const ipAllowed = await consumeVSLRateLimit({
      identity: '*',
      limit: 20,
      purpose: 'registration-redemption',
      req,
      windowMinutes: 15,
    })
    const tokenAllowed = ipAllowed
      ? await consumeVSLRateLimit({
          identity: token ? hashVSLAccessToken(token) : 'empty',
          limit: 10,
          purpose: 'registration-redemption',
          req,
          windowMinutes: 15,
        })
      : false

    if (!tokenAllowed || token.length < 40) {
      return privateJSON(
        { message: 'This registration link is invalid or has expired.' },
        { status: 400 },
      )
    }

    const drafts = await req.payload.find({
      collection: 'school-registration-drafts',
      limit: 1,
      overrideAccess: true,
      where: {
        and: [
          { tokenHash: { equals: hashVSLAccessToken(token) } },
          { expiresAt: { greater_than: new Date().toISOString() } },
        ],
      },
    })
    const draft = drafts.docs[0]
    const registrationData = draft?.registrationData
    if (!draft || !registrationData || typeof registrationData !== 'string') {
      return privateJSON(
        { message: 'This registration link is invalid or has expired.' },
        { status: 400 },
      )
    }

    let parsedRegistrationData: RegistrationRequestBody
    try {
      parsedRegistrationData = JSON.parse(registrationData) as RegistrationRequestBody
    } catch {
      return privateJSON(
        { message: 'This registration link is invalid or has expired.' },
        { status: 400 },
      )
    }

    return saveVSLRegistration({
      authenticatedFamily: null,
      body: parsedRegistrationData,
      draftID: draft.id,
      req,
    })
  },
}
