import { commitTransaction, initTransaction, killTransaction, type Endpoint } from 'payload'

import { getAuthenticatedVSLFamily } from '@/features/school-registration/portalServer'
import { getVSLPublicURL } from '@/features/school-registration/publicURL'
import {
  clearVSLSessionCookie,
  createVSLOpaqueToken,
  createVSLSessionCookie,
  getCookieValue,
  hashVSLAccessToken,
  VSL_FAMILY_SESSION_COOKIE,
  VSL_MAGIC_LINK_MINUTES,
  VSL_SESSION_SECONDS,
} from '@/features/school-registration/portalSession'
import {
  consumeVSLRateLimit,
  hasAllowedVSLOrigin,
  privateJSON,
  pruneVSLRateLimitAttempts,
  VSL_PRIVATE_HEADERS,
} from '@/features/school-registration/endpointSecurity'
import { VSL_SCHOOL_YEAR } from '@/features/school-registration/tuition'

type RequestBody = Record<string, unknown>

function getString(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

async function readBody(req: Parameters<Endpoint['handler']>[0]): Promise<RequestBody | null> {
  if (!req.json) return null
  try {
    return (await req.json()) as RequestBody
  } catch {
    return null
  }
}

function relationID(value: unknown): number | string | null {
  if (typeof value === 'number' || typeof value === 'string') return value
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as { id?: unknown }).id
    return typeof id === 'number' || typeof id === 'string' ? id : null
  }
  return null
}

function dayValue(value: string | null | undefined): string {
  return value ? value.slice(0, 10) : ''
}

const ACCESS_RESPONSE = {
  message: 'If those details match an active family, a secure access link will be sent by email.',
}

async function pruneExpiredVSLAccess(req: Parameters<Endpoint['handler']>[0]): Promise<void> {
  const now = new Date().toISOString()
  const old = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

  try {
    await Promise.all([
      req.payload.delete({
        collection: 'school-family-access-tokens',
        overrideAccess: true,
        where: { expiresAt: { less_than: now } },
      }),
      req.payload.delete({
        collection: 'school-family-sessions',
        overrideAccess: true,
        where: {
          or: [
            { expiresAt: { less_than: now } },
            { and: [{ revokedAt: { exists: true } }, { updatedAt: { less_than: old } }] },
          ],
        },
      }),
    ])
  } catch (error) {
    req.payload.logger.warn({ err: error, msg: 'Expired VSL access records were not pruned.' })
  }
}

export const requestVSLFamilyAccessEndpoint: Endpoint = {
  path: '/vsl-family-access',
  method: 'post',
  handler: async (req) => {
    if (!hasAllowedVSLOrigin(req))
      return privateJSON({ message: 'Invalid request.' }, { status: 403 })

    const body = await readBody(req)
    if (!body) return privateJSON({ message: 'Invalid request.' }, { status: 400 })
    if (getString(body.website, 200)) return privateJSON(ACCESS_RESPONSE, { status: 202 })

    const familyIdentifier = getString(
      body.familyIdentifier || body.parishFamilyID,
      80,
    ).toUpperCase()
    const email = getString(body.email, 254).toLowerCase()
    await Promise.all([pruneVSLRateLimitAttempts(req), pruneExpiredVSLAccess(req)])
    const ipAllowed = await consumeVSLRateLimit({
      identity: '*',
      limit: 20,
      purpose: 'access-request',
      req,
      windowMinutes: 60,
    })
    const allowed = ipAllowed
      ? await consumeVSLRateLimit({
          identity: email || familyIdentifier || 'empty',
          limit: 5,
          purpose: 'access-request',
          req,
          windowMinutes: 60,
        })
      : false

    if (!allowed || !ipAllowed || !familyIdentifier || !isEmail(email)) {
      return privateJSON(ACCESS_RESPONSE, { status: 202 })
    }

    const matches = await req.payload.find({
      collection: 'school-families',
      limit: 1,
      overrideAccess: true,
      where: {
        and: [
          {
            or: [
              { schoolFamilyID: { equals: familyIdentifier } },
              { parishFamilyID: { equals: familyIdentifier } },
            ],
          },
          { status: { equals: 'active' } },
          { verifiedParentEmail: { equals: email } },
        ],
      },
    })
    const family = matches.docs[0]

    if (!family) return privateJSON(ACCESS_RESPONSE, { status: 202 })

    const lastRequest = family.portalAccessRequestedAt
      ? new Date(family.portalAccessRequestedAt).getTime()
      : 0
    if (Date.now() - lastRequest < 2 * 60 * 1000) {
      return privateJSON(ACCESS_RESPONSE, { status: 202 })
    }

    const accessToken = createVSLOpaqueToken()
    const expiresAt = new Date(Date.now() + VSL_MAGIC_LINK_MINUTES * 60 * 1000).toISOString()

    await req.payload.delete({
      collection: 'school-family-access-tokens',
      overrideAccess: true,
      where: { family: { equals: family.id } },
    })
    await req.payload.create({
      collection: 'school-family-access-tokens',
      overrideAccess: true,
      data: { family: family.id, tokenHash: hashVSLAccessToken(accessToken), expiresAt },
    })
    await req.payload.update({
      collection: 'school-families',
      id: family.id,
      overrideAccess: true,
      data: { portalAccessRequestedAt: new Date().toISOString() },
    })

    const accessURL = getVSLPublicURL()
    accessURL.hash = new URLSearchParams({ vslAccess: accessToken }).toString()

    if (req.payload.email.name !== 'console') {
      try {
        await req.payload.sendEmail({
          to: email,
          subject: `Secure VSL family access · ${VSL_SCHOOL_YEAR}`,
          text: `Open this secure, single-use link within ${VSL_MAGIC_LINK_MINUTES} minutes to review your family and student information:\n\n${accessURL.toString()}\n\nIf you did not request this link, you may ignore this email.`,
          html: `<div style="font-family:Arial,sans-serif;color:#222;line-height:1.6"><h1 style="font-size:22px">VSL family access</h1><p>Use the secure link below within ${VSL_MAGIC_LINK_MINUTES} minutes to review your family and student information.</p><p><a href="${accessURL.toString()}">Continue to VSL registration</a></p><p style="color:#666;font-size:13px">This link is single-use. If you did not request it, you may ignore this email.</p></div>`,
        })
      } catch (error) {
        req.payload.logger.error({ err: error, msg: 'VSL family access email could not be sent.' })
      }
    }

    return privateJSON(
      {
        ...ACCESS_RESPONSE,
        ...(process.env.NODE_ENV === 'development'
          ? { developmentAccessURL: accessURL.toString() }
          : {}),
      },
      { status: 202 },
    )
  },
}

export const redeemVSLFamilyAccessEndpoint: Endpoint = {
  path: '/vsl-family-session',
  method: 'post',
  handler: async (req) => {
    if (!hasAllowedVSLOrigin(req))
      return privateJSON({ message: 'Invalid request.' }, { status: 403 })
    const body = await readBody(req)
    const token = getString(body?.token, 200)
    await pruneVSLRateLimitAttempts(req)
    const ipAllowed = await consumeVSLRateLimit({
      identity: '*',
      limit: 20,
      purpose: 'access-redemption',
      req,
      windowMinutes: 15,
    })
    const allowed = ipAllowed
      ? await consumeVSLRateLimit({
          identity: token ? hashVSLAccessToken(token) : 'empty',
          limit: 10,
          purpose: 'access-redemption',
          req,
          windowMinutes: 15,
        })
      : false

    if (!allowed || !ipAllowed || token.length < 40) {
      return privateJSON(
        { message: 'This secure link is invalid or has expired.' },
        { status: 400 },
      )
    }

    const matches = await req.payload.find({
      collection: 'school-family-access-tokens',
      limit: 1,
      overrideAccess: true,
      where: {
        and: [
          { tokenHash: { equals: hashVSLAccessToken(token) } },
          { expiresAt: { greater_than: new Date().toISOString() } },
        ],
      },
    })
    const accessToken = matches.docs[0]
    const familyID = accessToken ? relationID(accessToken.family) : null
    const family = familyID
      ? await req.payload.findByID({
          collection: 'school-families',
          id: familyID,
          overrideAccess: true,
        })
      : null
    if (!accessToken || !family || family.status !== 'active' || !family.emailVerifiedAt) {
      return privateJSON(
        { message: 'This secure link is invalid or has expired.' },
        { status: 400 },
      )
    }

    const sessionToken = createVSLOpaqueToken()
    const transactionStarted = await initTransaction(req)

    try {
      await req.payload.delete({
        collection: 'school-family-access-tokens',
        id: accessToken.id,
        overrideAccess: true,
        req,
      })
      await req.payload.update({
        collection: 'school-family-sessions',
        overrideAccess: true,
        req,
        where: {
          and: [{ family: { equals: family.id } }, { revokedAt: { exists: false } }],
        },
        data: { revokedAt: new Date().toISOString() },
      })
      await req.payload.create({
        collection: 'school-family-sessions',
        overrideAccess: true,
        req,
        data: {
          family: family.id,
          tokenHash: hashVSLAccessToken(sessionToken),
          expiresAt: new Date(Date.now() + VSL_SESSION_SECONDS * 1000).toISOString(),
        },
      })
      await req.payload.update({
        collection: 'school-families',
        id: family.id,
        overrideAccess: true,
        req,
        data: {
          profileVerifiedAt: new Date().toISOString(),
        },
      })
      if (transactionStarted) await commitTransaction(req)
    } catch (error) {
      if (transactionStarted) await killTransaction(req)
      req.payload.logger.error({ err: error, msg: 'VSL family session could not be created.' })
      return privateJSON({ message: 'This secure link could not be used.' }, { status: 500 })
    }

    return privateJSON(
      { message: 'Secure family access confirmed.' },
      { headers: { 'Set-Cookie': createVSLSessionCookie(sessionToken) } },
    )
  },
}

export const getVSLFamilyProfileEndpoint: Endpoint = {
  path: '/vsl-family-profile',
  method: 'get',
  handler: async (req) => {
    const family = await getAuthenticatedVSLFamily(req)
    if (!family)
      return privateJSON({ message: 'Secure family access is required.' }, { status: 401 })

    const [studentsResult, enrollmentsResult] = await Promise.all([
      req.payload.find({
        collection: 'school-students',
        limit: 30,
        overrideAccess: true,
        pagination: false,
        sort: 'siblingOrder',
        where: {
          and: [{ family: { equals: family.id } }, { active: { equals: true } }],
        },
      }),
      req.payload.find({
        collection: 'school-enrollments',
        limit: 200,
        overrideAccess: true,
        pagination: false,
        sort: '-schoolYear',
        where: { family: { equals: family.id } },
      }),
    ])

    const students = studentsResult.docs.map((student) => {
      const enrollments = enrollmentsResult.docs.filter(
        (enrollment) => String(relationID(enrollment.student)) === String(student.id),
      )
      const current = enrollments.find((enrollment) => enrollment.schoolYear === VSL_SCHOOL_YEAR)
      const previous = enrollments.find((enrollment) => enrollment.schoolYear !== VSL_SCHOOL_YEAR)

      return {
        id: student.id,
        studentName: student.studentName,
        baptismalName: student.baptismalName || '',
        dateOfBirth: dayValue(student.dateOfBirth),
        baptismDate: dayValue(student.baptismDate),
        baptismChurch: student.baptismChurch || '',
        firstCommunion: Boolean(student.firstCommunion),
        allergies: student.allergies || '',
        siblingOrder: student.siblingOrder,
        currentEnrollment: current
          ? {
              reference: current.reference,
              registrationStatus: current.registrationStatus,
              previousCatechismClass: current.previousCatechismClass || '',
              requestedCatechismClass: current.requestedCatechismClass || '',
              previousVietnameseClass: current.previousVietnameseClass || '',
              program: current.program,
              childOrder: current.childOrder,
              expectedTuition: current.expectedTuition,
            }
          : null,
        previousEnrollment: previous
          ? {
              schoolYear: previous.schoolYear,
              requestedCatechismClass: previous.requestedCatechismClass || '',
              program: previous.program,
            }
          : null,
      }
    })

    return privateJSON({
      schoolYear: VSL_SCHOOL_YEAR,
      family: {
        familyRegistrationType: family.familyRegistrationType,
        parishFamilyID: family.parishFamilyID,
        schoolFamilyID: family.schoolFamilyID,
        address: family.address,
        fatherName: family.fatherName || '',
        fatherPhone: family.fatherPhone || '',
        fatherEmail: family.fatherEmail || '',
        motherName: family.motherName || '',
        motherPhone: family.motherPhone || '',
        motherEmail: family.motherEmail || '',
        emergencyContactName: family.emergencyContactName,
        emergencyContactPhone: family.emergencyContactPhone,
      },
      students,
    })
  },
}

export const updateVSLFamilyProfileEndpoint: Endpoint = {
  path: '/vsl-family-profile',
  method: 'post',
  handler: async (req) => {
    if (!hasAllowedVSLOrigin(req))
      return privateJSON({ message: 'Invalid request.' }, { status: 403 })
    const family = await getAuthenticatedVSLFamily(req)
    if (!family)
      return privateJSON({ message: 'Secure family access is required.' }, { status: 401 })
    const body = await readBody(req)
    if (!body) return privateJSON({ message: 'Invalid request.' }, { status: 400 })

    const address = getString(body.address, 500)
    const fatherName = getString(body.fatherName, 160)
    const fatherPhone = getString(body.fatherPhone, 40)
    const fatherEmail = getString(body.fatherEmail, 254).toLowerCase()
    const motherName = getString(body.motherName, 160)
    const motherPhone = getString(body.motherPhone, 40)
    const motherEmail = getString(body.motherEmail, 254).toLowerCase()
    const emergencyContactName = getString(body.emergencyContactName, 160)
    const emergencyContactPhone = getString(body.emergencyContactPhone, 40)
    const fatherEmailChanged = fatherEmail !== (family.fatherEmail || '').toLowerCase()
    const motherEmailChanged = motherEmail !== (family.motherEmail || '').toLowerCase()

    if (fatherEmailChanged || motherEmailChanged) {
      return privateJSON(
        { message: 'For account security, please ask school staff to change a parent email.' },
        { status: 400 },
      )
    }

    if (
      !address ||
      !(fatherName || motherName) ||
      !(isEmail(fatherEmail) || isEmail(motherEmail)) ||
      (fatherEmail && !isEmail(fatherEmail)) ||
      (motherEmail && !isEmail(motherEmail)) ||
      !emergencyContactName ||
      !emergencyContactPhone
    ) {
      return privateJSON(
        {
          message:
            'Please provide the address, one parent with a valid email, and emergency contact.',
        },
        { status: 400 },
      )
    }

    await req.payload.update({
      collection: 'school-families',
      id: family.id,
      overrideAccess: true,
      data: {
        address,
        fatherName: fatherName || undefined,
        fatherPhone: fatherPhone || undefined,
        fatherEmail: fatherEmail || undefined,
        motherName: motherName || undefined,
        motherPhone: motherPhone || undefined,
        motherEmail: motherEmail || undefined,
        emergencyContactName,
        emergencyContactPhone,
      },
    })

    return privateJSON({ message: 'Family information updated.' })
  },
}

export const logoutVSLFamilyEndpoint: Endpoint = {
  path: '/vsl-family-logout',
  method: 'post',
  handler: async (req) => {
    if (!hasAllowedVSLOrigin(req))
      return privateJSON({ message: 'Invalid request.' }, { status: 403 })
    const cookie = getCookieValue(req.headers.get('cookie'), VSL_FAMILY_SESSION_COOKIE)

    if (cookie) {
      const sessions = await req.payload.find({
        collection: 'school-family-sessions',
        limit: 1,
        overrideAccess: true,
        where: { tokenHash: { equals: hashVSLAccessToken(cookie) } },
      })
      if (sessions.docs[0]) {
        await req.payload.update({
          collection: 'school-family-sessions',
          id: sessions.docs[0].id,
          overrideAccess: true,
          data: { revokedAt: new Date().toISOString() },
        })
      }
    }

    return privateJSON(
      { message: 'Signed out.' },
      { headers: { ...VSL_PRIVATE_HEADERS, 'Set-Cookie': clearVSLSessionCookie() } },
    )
  },
}
