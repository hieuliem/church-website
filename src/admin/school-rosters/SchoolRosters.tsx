import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import Link from 'next/link'
import type { AdminViewServerProps, Where } from 'payload'

import { canUseSchoolDataTools, canUseSchoolRosters } from '@/access/roles'
import type { SchoolClass, SchoolEnrollment, SchoolStaff, SchoolStudent } from '@/payload-types'
import { getVSLTeacherClassIDs } from '@/features/school-registration/teacherAccess'
import { VSL_SCHOOL_YEAR } from '@/features/school-registration/tuition'
import './SchoolRosters.css'

const statusLabels: Record<SchoolEnrollment['registrationStatus'], string> = {
  complete: 'Complete',
  contacted: 'Family contacted',
  'documents-pending': 'Documents pending',
  new: 'New',
  'payment-pending': 'Payment pending',
  withdrawn: 'Withdrawn',
}

function relationID(value: unknown): string {
  if (value && typeof value === 'object' && 'id' in value) return String(value.id)
  return String(value ?? '')
}

function staffName(value: number | SchoolStaff | null | undefined): string {
  return value && typeof value === 'object' ? value.displayName : ''
}

function studentFrom(enrollment: SchoolEnrollment): SchoolStudent | null {
  return enrollment.student && typeof enrollment.student === 'object' ? enrollment.student : null
}

function classRoster(
  schoolClass: SchoolClass,
  assignments: Map<string, SchoolEnrollment[]>,
  canManage: boolean,
) {
  const roster = assignments.get(String(schoolClass.id)) || []
  const teacher = staffName(schoolClass.leadTeacher)
  const assistants = (schoolClass.assistants || []).map(staffName).filter(Boolean)
  const details = [
    schoolClass.room ? `Room ${schoolClass.room}` : '',
    schoolClass.meetingTime || '',
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <details className="school-rosters__card" key={schoolClass.id}>
      <summary>
        <span className="school-rosters__card-heading">
          <span className="school-rosters__program">
            {schoolClass.program === 'catechism' ? 'GIÁO LÝ' : 'VIỆT NGỮ'}
          </span>
          <strong>{schoolClass.className}</strong>
          {schoolClass.level ? <small>{schoolClass.level}</small> : null}
        </span>
        <span className="school-rosters__count">
          <strong>{roster.length}</strong>
          <small>{roster.length === 1 ? 'student' : 'students'}</small>
        </span>
      </summary>
      <div className="school-rosters__card-body">
        <div className="school-rosters__staff">
          <p>
            <span>Teacher</span>
            <strong>{teacher || 'Not assigned'}</strong>
          </p>
          <p>
            <span>{assistants.length === 1 ? 'Assistant' : 'Assistants'}</span>
            <strong>{assistants.join(' · ') || 'Not assigned'}</strong>
          </p>
          {details ? (
            <p>
              <span>Meeting</span>
              <strong>{details}</strong>
            </p>
          ) : null}
        </div>
        {roster.length ? (
          <ol className="school-rosters__students">
            {roster.map((enrollment) => {
              const student = studentFrom(enrollment)
              return (
                <li className={canManage ? undefined : 'is-readonly'} key={enrollment.id}>
                  <span>{student?.studentName || 'Student record'}</span>
                  <small>{statusLabels[enrollment.registrationStatus]}</small>
                  {canManage ? (
                    <Link href={`/admin/collections/school-enrollments/${enrollment.id}`}>
                      Review
                    </Link>
                  ) : null}
                </li>
              )
            })}
          </ol>
        ) : (
          <p className="school-rosters__empty">No students have been placed in this class.</p>
        )}
        <div className="school-rosters__actions">
          {canManage ? (
            <Link href={`/admin/collections/school-classes/${schoolClass.id}`}>Edit class</Link>
          ) : null}
          <a
            href={`/api/vsl-school-export?${new URLSearchParams({
              classID: String(schoolClass.id),
              schoolYear: schoolClass.schoolYear,
              scope: 'minimal-roster',
            })}`}
          >
            Export this roster
          </a>
        </div>
      </div>
    </details>
  )
}

export async function SchoolRosters({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const user = initPageResult.req.user
  if (!user || !canUseSchoolRosters(initPageResult.req)) {
    return (
      <Gutter>
        <div className="school-rosters__unauthorized">
          <h1>School roster access required</h1>
          <p>Your account cannot view protected VSL class rosters.</p>
        </div>
      </Gutter>
    )
  }

  const requestedYear = searchParams?.schoolYear
  const schoolYear =
    typeof requestedYear === 'string' && /^20\d{2}[-–]20\d{2}$/.test(requestedYear)
      ? requestedYear
      : VSL_SCHOOL_YEAR
  const canManage = canUseSchoolDataTools(initPageResult.req)
  const teacherClassIDs = canManage
    ? null
    : await getVSLTeacherClassIDs(initPageResult.req, schoolYear)
  const classWhere: Where = canManage
    ? { schoolYear: { equals: schoolYear } }
    : teacherClassIDs?.length
      ? {
          and: [{ id: { in: teacherClassIDs } }, { schoolYear: { equals: schoolYear } }],
        }
      : { id: { equals: -1 } }
  const enrollmentWhere: Where = canManage
    ? { schoolYear: { equals: schoolYear } }
    : teacherClassIDs?.length
      ? {
          and: [
            { schoolYear: { equals: schoolYear } },
            {
              or: [
                { catechismClass: { in: teacherClassIDs } },
                { vietnameseClass: { in: teacherClassIDs } },
              ],
            },
          ],
        }
      : { id: { equals: -1 } }
  const [classes, enrollments] = await Promise.all([
    initPageResult.req.payload.find({
      collection: 'school-classes',
      depth: 1,
      limit: 500,
      pagination: false,
      overrideAccess: true,
      req: initPageResult.req,
      sort: 'className',
      where: classWhere,
    }),
    initPageResult.req.payload.find({
      collection: 'school-enrollments',
      depth: 1,
      limit: 3000,
      pagination: false,
      overrideAccess: true,
      req: initPageResult.req,
      sort: 'student',
      where: enrollmentWhere,
    }),
  ])
  const activeClasses = classes.docs.filter((entry) => entry.active !== false)
  const assignments = new Map<string, SchoolEnrollment[]>()
  for (const enrollment of enrollments.docs) {
    for (const selected of [enrollment.catechismClass, enrollment.vietnameseClass]) {
      const id = relationID(selected)
      if (!id) continue
      const current = assignments.get(id) || []
      current.push(enrollment)
      assignments.set(id, current)
    }
  }
  for (const roster of assignments.values()) {
    roster.sort((left, right) =>
      (studentFrom(left)?.studentName || '').localeCompare(
        studentFrom(right)?.studentName || '',
        'vi',
      ),
    )
  }
  const needsCatechism = enrollments.docs.filter(
    (entry) =>
      entry.registrationStatus !== 'withdrawn' &&
      (entry.program === 'catechism' || entry.program === 'both') &&
      !entry.catechismClass,
  ).length
  const needsVietnamese = enrollments.docs.filter(
    (entry) =>
      entry.registrationStatus !== 'withdrawn' &&
      (entry.program === 'vietnamese' || entry.program === 'both') &&
      !entry.vietnameseClass,
  ).length
  const catechism = activeClasses.filter((entry) => entry.program === 'catechism')
  const vietnamese = activeClasses.filter((entry) => entry.program === 'vietnamese')

  return (
    <DefaultTemplate
      i18n={initPageResult.req.i18n}
      locale={initPageResult.locale}
      params={params}
      payload={initPageResult.req.payload}
      permissions={initPageResult.permissions}
      searchParams={searchParams}
      user={user}
      visibleEntities={initPageResult.visibleEntities}
    >
      <Gutter className="school-rosters">
        <header className="school-rosters__header">
          <div>
            <p className="school-rosters__eyebrow">VSL SCHOOL · MINIMUM NECESSARY DATA</p>
            <h1>Class Rosters</h1>
            <p>
              {canManage
                ? 'Confirm placements, see teachers and assistants, and prepare an everyday roster without exposing family, medical, birth, or payment information.'
                : 'View only the privacy-minimized rosters assigned to your linked School Staff profile.'}
            </p>
          </div>
          <form action="/admin/school-rosters" method="get">
            <label htmlFor="roster-school-year">School year</label>
            <span>
              <input
                defaultValue={schoolYear}
                id="roster-school-year"
                name="schoolYear"
                pattern="20[0-9]{2}[-–]20[0-9]{2}"
              />
              <button type="submit">View</button>
            </span>
          </form>
        </header>

        {canManage ? (
          <nav className="school-rosters__nav" aria-label="School roster tools">
            <Link href="/admin/collections/school-staff">Manage staff</Link>
            <Link href="/admin/collections/school-classes">Manage classes</Link>
            <Link href="/admin/collections/school-enrollments">Place students</Link>
            <Link href="/admin/school-data-exchange">School data exchange</Link>
          </nav>
        ) : null}

        <section
          className={`school-rosters__summary${canManage ? '' : ' is-teacher'}`}
          aria-label="Roster summary"
        >
          <article>
            <strong>{enrollments.totalDocs}</strong>
            <span>registered students</span>
          </article>
          <article>
            <strong>{activeClasses.length}</strong>
            <span>active classes</span>
          </article>
          {canManage ? (
            <article className={needsCatechism + needsVietnamese ? 'needs-attention' : ''}>
              <strong>{needsCatechism + needsVietnamese}</strong>
              <span>placements needed</span>
            </article>
          ) : null}
        </section>

        {canManage && needsCatechism + needsVietnamese > 0 ? (
          <aside className="school-rosters__notice">
            <strong>Placement queue:</strong> {needsCatechism} Giáo Lý and {needsVietnamese} Việt
            Ngữ assignments remain. Open{' '}
            <Link href="/admin/collections/school-enrollments">School Enrollments</Link> to confirm
            them.
          </aside>
        ) : null}

        {[
          ['Giáo Lý · Catechism', catechism],
          ['Việt Ngữ · Vietnamese', vietnamese],
        ].map(([label, programClasses]) => (
          <section className="school-rosters__program-section" key={String(label)}>
            <div className="school-rosters__section-heading">
              <h2>{String(label)}</h2>
              <span>{(programClasses as SchoolClass[]).length} classes</span>
            </div>
            {(programClasses as SchoolClass[]).length ? (
              <div className="school-rosters__grid">
                {(programClasses as SchoolClass[]).map((schoolClass) =>
                  classRoster(schoolClass, assignments, canManage),
                )}
              </div>
            ) : (
              <div className="school-rosters__blank">
                {canManage ? (
                  <>
                    No classes have been created for {schoolYear}.{' '}
                    <Link href="/admin/collections/school-classes/create">
                      Create the first class
                    </Link>
                    .
                  </>
                ) : (
                  <>No active classes are assigned to your School Staff profile for {schoolYear}.</>
                )}
              </div>
            )}
          </section>
        ))}
      </Gutter>
    </DefaultTemplate>
  )
}
