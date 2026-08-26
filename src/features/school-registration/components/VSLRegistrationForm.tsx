'use client'

import { FormEvent, useCallback, useEffect, useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Plus,
  ShieldCheck,
  UserRoundPlus,
  UsersRound,
} from 'lucide-react'

import {
  getVSLExpectedTuition,
  getVSLTuitionOrder,
  VSL_CHILD_ORDER_OPTIONS,
  VSL_PROGRAM_OPTIONS,
  VSL_SCHOOL_YEAR,
  type VSLChildOrder,
  type VSLProgram,
} from '../tuition'

type SubmissionResult = {
  expectedTuition: number
  reference: string
}

type RegistrationVerificationRequest = {
  developmentVerificationURL?: string
  message: string
}

type PendingReviewResult = SubmissionResult & {
  pendingReview: true
}

type EnrollmentSummary = {
  childOrder: VSLChildOrder
  expectedTuition: number
  previousCatechismClass: string
  previousVietnameseClass: string
  program: VSLProgram
  reference: string
  registrationStatus: string
  requestedCatechismClass: string
}

type PreviousEnrollmentSummary = {
  program: VSLProgram
  requestedCatechismClass: string
  schoolYear: string
}

type StudentProfile = {
  allergies: string
  baptismChurch: string
  baptismDate: string
  baptismalName: string
  currentEnrollment: EnrollmentSummary | null
  dateOfBirth: string
  firstCommunion: boolean
  id: number | string
  previousEnrollment: PreviousEnrollmentSummary | null
  siblingOrder: number
  studentName: string
}

type FamilyDetails = {
  address: string
  emergencyContactName: string
  emergencyContactPhone: string
  familyRegistrationType: 'parish' | 'non-parish'
  fatherEmail: string
  fatherName: string
  fatherPhone: string
  motherEmail: string
  motherName: string
  motherPhone: string
  parishFamilyID: string | null
  schoolFamilyID: string
}

type FamilyProfile = {
  family: FamilyDetails
  schoolYear: string
  students: StudentProfile[]
}

type PortalMode = 'choice' | 'new' | 'returning'

const inputClassName =
  'mt-2 min-h-11 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-base text-foreground outline-none transition placeholder:text-muted-foreground/65 focus:border-primary focus:ring-2 focus:ring-primary/15'
const labelClassName = 'block text-sm font-semibold leading-6 text-foreground'
const primaryButtonClassName =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70'
const secondaryButtonClassName =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-primary/25 px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60'

const affirmations = [
  'Phụ huynh và học sinh tham dự Thánh Lễ Chúa Nhật hoặc chiều Thứ Bảy · Parents and students attend Sunday Mass or Saturday Vigil Mass.',
  'Đưa đón học sinh đúng giờ · Bring students to class and pick them up on time.',
  'Dành ít nhất một giờ mỗi tuần để cùng học sinh trao đổi tài liệu Giáo Lý · Spend at least one hour each week discussing catechetical materials with the student.',
  'Cộng tác với giáo lý viên và tình nguyện phục vụ trường hoặc giáo xứ · Cooperate with catechists and volunteer in the school or parish.',
  'Học sinh mới nộp chứng chỉ Rửa Tội và Rước Lễ Lần Đầu nếu đã lãnh nhận ngoài giáo xứ · New students provide Baptism and First Communion certificates when received outside the parish.',
  'Phụ huynh tham gia dọn Hội Trường ít nhất một lần trong năm học · Parents help clean the Church Hall at least once during the school year.',
]

function Field({
  children,
  className = '',
  hint,
  label,
  required = false,
}: {
  children: React.ReactNode
  className?: string
  hint?: string
  label: string
  required?: boolean
}) {
  return (
    <label className={`${labelClassName} ${className}`}>
      {label}
      {required ? (
        <span className="ml-1 text-primary" aria-hidden="true">
          *
        </span>
      ) : null}
      {children}
      {hint ? (
        <span className="mt-1.5 block text-xs font-normal leading-5 text-muted-foreground">
          {hint}
        </span>
      ) : null}
    </label>
  )
}

function SectionHeading({ children, number }: { children: React.ReactNode; number: string }) {
  return (
    <div className="mb-6 flex items-center gap-3 border-b border-border pb-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
        {number}
      </span>
      <h3 className="font-serif text-xl font-semibold leading-tight text-foreground">{children}</h3>
    </div>
  )
}

function ErrorMessage({ message }: { message: string }) {
  if (!message) return null

  return (
    <p
      className="mt-6 rounded-lg border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm leading-6 text-destructive"
      role="alert"
    >
      {message}
    </p>
  )
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="rounded-xl border border-primary/15 bg-primary/[0.035] p-4 text-sm leading-6 text-muted-foreground sm:p-5"
      role="status"
    >
      {children}
    </div>
  )
}

function Honeypot() {
  return (
    <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
      <label>
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  )
}

async function readResponse<T>(
  response: Response,
): Promise<T & { code?: string; message?: string }> {
  let data: unknown = {}

  try {
    data = await response.json()
  } catch {
    // A friendly fallback below covers an unexpected non-JSON response.
  }

  return (data && typeof data === 'object' ? data : {}) as T & {
    code?: string
    message?: string
  }
}

function formValues(form: HTMLFormElement): Record<string, unknown> {
  return Object.fromEntries(new FormData(form).entries())
}

function tokenFromSharedURL(value: string, key: 'vslAccess' | 'vslRegistration'): string {
  try {
    const url = new URL(value, window.location.origin)
    const fragment = new URLSearchParams(url.hash.slice(1))
    return fragment.get(key) || url.searchParams.get(key) || ''
  } catch {
    return ''
  }
}

function takeSecureTokensFromCurrentURL(): {
  accessToken: string
  registrationToken: string
} {
  const url = new URL(window.location.href)
  const fragment = new URLSearchParams(url.hash.slice(1))
  const accessToken = fragment.get('vslAccess') || url.searchParams.get('vslAccess') || ''
  const registrationToken =
    fragment.get('vslRegistration') || url.searchParams.get('vslRegistration') || ''
  const containsSecureFragment = fragment.has('vslAccess') || fragment.has('vslRegistration')
  const containsSecureQuery =
    url.searchParams.has('vslAccess') || url.searchParams.has('vslRegistration')

  if (containsSecureFragment) {
    fragment.delete('vslAccess')
    fragment.delete('vslRegistration')
    const remainingFragment = fragment.toString()
    url.hash = remainingFragment ? `#${remainingFragment}` : ''
  }

  if (containsSecureQuery) {
    url.searchParams.delete('vslAccess')
    url.searchParams.delete('vslRegistration')
  }

  if (containsSecureFragment || containsSecureQuery) {
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
  }

  return { accessToken, registrationToken }
}

function hasValidHousehold(values: Record<string, unknown>): boolean {
  const fatherName = String(values.fatherName || '').trim()
  const motherName = String(values.motherName || '').trim()
  const fatherEmail = String(values.fatherEmail || '').trim()
  const motherEmail = String(values.motherEmail || '').trim()

  return Boolean((fatherName || motherName) && (fatherEmail || motherEmail))
}

function HouseholdFields({
  family,
  includeFamilyID,
  lockEmails = false,
}: {
  family?: FamilyDetails
  includeFamilyID: boolean
  lockEmails?: boolean
}) {
  const [familyRegistrationType, setFamilyRegistrationType] =
    useState<'parish' | 'non-parish'>(
      family?.familyRegistrationType ?? 'parish',
    )
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {includeFamilyID ? (
        <div className="sm:col-span-2 grid gap-5">
          <fieldset>
            <legend className={labelClassName}>Parish Registration</legend>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4">
                <input
                  className="mt-1"
                  checked={familyRegistrationType === 'parish'}
                  name="familyRegistrationType"
                  onChange={() => setFamilyRegistrationType('parish')}
                  type="radio"
                  value="parish"
                />

                <span>
                  <span className="block font-semibold text-foreground">
                    Registered Parish Family
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    Our family has a parish Family ID.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4">
                <input
                  className="mt-1"
                  checked={familyRegistrationType === 'non-parish'}
                  name="familyRegistrationType"
                  onChange={() => setFamilyRegistrationType('non-parish')}
                  type="radio"
                  value="non-parish"
                />

                <span>
                  <span className="block font-semibold text-foreground">
                    Not Registered with the Parish
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    VSL will assign our family a permanent School Family ID.
                  </span>
                </span>
              </label>
            </div>
          </fieldset>

          {familyRegistrationType === 'parish' ? (
            <Field
              label="Số Danh Bộ · Parish Family ID"
              hint="Use the family number assigned by the parish. This is not a password."
              required
            >
              <input
                className={inputClassName}
                defaultValue={family?.parishFamilyID ?? ''}
                name="parishFamilyID"
                autoCapitalize="characters"
                autoComplete="off"
                required
              />
            </Field>
          ) : (
            <div className="rounded-xl border border-primary/15 bg-primary/5 p-4 text-sm leading-6 text-muted-foreground">
              No Parish Family ID is required. After registration, VSL will assign your household a
              permanent School Family ID for future registration and secure portal access.
            </div>
          )}
        </div>
      ) : null}

      <Field className="sm:col-span-2" label="Địa Chỉ · Home Address" required>
        <textarea
          className={`${inputClassName} min-h-24 resize-y`}
          defaultValue={family?.address}
          name="address"
          autoComplete="street-address"
          required
        />
      </Field>

      <Field className="sm:col-span-2" label="Tên Cha · Father’s Name">
        <input
          className={inputClassName}
          defaultValue={family?.fatherName}
          name="fatherName"
          autoComplete="section-vsl-father name"
        />
      </Field>
      <Field label="Điện Thoại Cha · Father’s Phone">
        <input
          className={inputClassName}
          defaultValue={family?.fatherPhone}
          name="fatherPhone"
          type="tel"
          autoComplete="section-vsl-father tel"
        />
      </Field>
      <Field label="Điện Thư Cha · Father’s Email">
        <input
          className={`${inputClassName} ${lockEmails ? 'cursor-not-allowed bg-muted/55 text-muted-foreground' : ''}`}
          defaultValue={family?.fatherEmail}
          name="fatherEmail"
          type="email"
          autoComplete="section-vsl-father email"
          readOnly={lockEmails}
        />
      </Field>

      <Field className="sm:col-span-2" label="Tên Mẹ · Mother’s Name">
        <input
          className={inputClassName}
          defaultValue={family?.motherName}
          name="motherName"
          autoComplete="section-vsl-mother name"
        />
      </Field>
      <Field label="Điện Thoại Mẹ · Mother’s Phone">
        <input
          className={inputClassName}
          defaultValue={family?.motherPhone}
          name="motherPhone"
          type="tel"
          autoComplete="section-vsl-mother tel"
        />
      </Field>
      <Field label="Điện Thư Mẹ · Mother’s Email">
        <input
          className={`${inputClassName} ${lockEmails ? 'cursor-not-allowed bg-muted/55 text-muted-foreground' : ''}`}
          defaultValue={family?.motherEmail}
          name="motherEmail"
          type="email"
          autoComplete="section-vsl-mother email"
          readOnly={lockEmails}
        />
      </Field>

      <p className="text-xs leading-5 text-muted-foreground sm:col-span-2">
        {lockEmails
          ? 'Verified email addresses cannot be changed in the family portal. Please contact school staff when an email needs to be updated.'
          : 'Please provide at least one parent or guardian name and one verified email address. A phone number is also strongly recommended.'}
      </p>

      <Field label="Liên Lạc Khẩn Cấp · Emergency Contact" required>
        <input
          className={inputClassName}
          defaultValue={family?.emergencyContactName}
          name="emergencyContactName"
          autoComplete="section-vsl-emergency name"
          required
        />
      </Field>
      <Field label="Điện Thoại Khẩn Cấp · Emergency Phone" required>
        <input
          className={inputClassName}
          defaultValue={family?.emergencyContactPhone}
          name="emergencyContactPhone"
          type="tel"
          autoComplete="section-vsl-emergency tel"
          required
        />
      </Field>
    </div>
  )
}

function StudentFields({ student }: { student?: StudentProfile | null }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Họ và Tên · Full Name" required>
        <input
          className={inputClassName}
          defaultValue={student?.studentName}
          name="studentName"
          autoComplete="off"
          required
        />
      </Field>
      <Field label="Tên Thánh · Baptismal Name">
        <input
          className={inputClassName}
          defaultValue={student?.baptismalName}
          name="baptismalName"
        />
      </Field>
      <Field label="Ngày Sinh · Date of Birth" required>
        <input
          className={inputClassName}
          defaultValue={student?.dateOfBirth}
          name="dateOfBirth"
          type="date"
          required
        />
      </Field>
      <div className="hidden sm:block" aria-hidden="true" />
      <Field label="Ngày Rửa Tội · Baptism Date">
        <input
          className={inputClassName}
          defaultValue={student?.baptismDate}
          name="baptismDate"
          type="date"
        />
      </Field>
      <Field label="Nhà Thờ Rửa Tội · Baptism Church">
        <input
          className={inputClassName}
          defaultValue={student?.baptismChurch}
          name="baptismChurch"
        />
      </Field>
      <label className="flex min-h-11 items-start gap-3 rounded-lg border border-border bg-background px-4 py-3 text-sm font-semibold leading-6 text-foreground sm:col-span-2">
        <input
          className="mt-1 h-4 w-4 accent-primary"
          defaultChecked={student?.firstCommunion}
          name="firstCommunion"
          type="checkbox"
        />
        Đã Xưng Tội Rước Lễ Lần Đầu · First Communion received
      </label>
      <Field className="sm:col-span-2" label="Dị Ứng · Allergies or Medical Notes">
        <textarea
          className={`${inputClassName} min-h-24 resize-y`}
          defaultValue={student?.allergies}
          name="allergies"
        />
      </Field>
    </div>
  )
}

function TuitionSchedule({
  childOrder,
  program,
}: {
  childOrder: VSLChildOrder
  program: VSLProgram | ''
}) {
  const tuition = getVSLExpectedTuition(program || undefined, childOrder)
  const orderLabel = VSL_CHILD_ORDER_OPTIONS.find((option) => option.value === childOrder)?.label

  return (
    <div className="mt-6 overflow-hidden rounded-xl border border-border">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-primary px-4 py-3 text-sm font-bold text-primary-foreground">
        <span>Học Phí {VSL_SCHOOL_YEAR} · Tuition Schedule</span>
        <span className="rounded-full bg-white/15 px-3 py-1 text-xs">{orderLabel} rate</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-left text-sm">
          <caption className="sr-only">VSL tuition by program and family sibling order</caption>
          <thead className="bg-muted/55 text-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold" scope="col">
                Program
              </th>
              <th className="px-3 py-3 font-semibold" scope="col">
                1st
              </th>
              <th className="px-3 py-3 font-semibold" scope="col">
                2nd
              </th>
              <th className="px-3 py-3 font-semibold" scope="col">
                3rd
              </th>
              <th className="px-3 py-3 font-semibold" scope="col">
                4th+
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium text-foreground" scope="row">
                Việt Ngữ or Giáo Lý
              </th>
              <td className="px-3 py-3">$100</td>
              <td className="px-3 py-3">$90</td>
              <td className="px-3 py-3">$80</td>
              <td className="px-3 py-3">$40</td>
            </tr>
            <tr>
              <th className="px-4 py-3 font-medium text-foreground" scope="row">
                Both programs
              </th>
              <td className="px-3 py-3">$200</td>
              <td className="px-3 py-3">$180</td>
              <td className="px-3 py-3">$160</td>
              <td className="px-3 py-3">$80</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-border bg-primary/[0.035] px-4 py-4">
        <span className="text-sm font-semibold text-foreground">Expected tuition</span>
        <span aria-live="polite" className="font-serif text-2xl font-semibold text-primary">
          {tuition === null ? '—' : `$${tuition}`}
        </span>
      </div>
    </div>
  )
}

function ClassAndTuitionFields({
  childOrder,
  program,
  setProgram,
  student,
}: {
  childOrder: VSLChildOrder
  program: VSLProgram | ''
  setProgram: (program: VSLProgram | '') => void
  student?: StudentProfile | null
}) {
  const current = student?.currentEnrollment
  const previous = student?.previousEnrollment
  const previousCatechism =
    current?.previousCatechismClass || previous?.requestedCatechismClass || ''

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Lớp Giáo Lý Năm Trước · Previous Catechism">
          <input
            className={inputClassName}
            defaultValue={previousCatechism}
            name="previousCatechismClass"
          />
        </Field>
        <Field label="Lớp Giáo Lý Năm Nay · Requested Catechism">
          <input
            className={inputClassName}
            defaultValue={current?.requestedCatechismClass}
            name="requestedCatechismClass"
          />
        </Field>
        <Field label="Lớp Việt Ngữ Năm Trước · Previous Vietnamese">
          <input
            className={inputClassName}
            defaultValue={current?.previousVietnameseClass}
            name="previousVietnameseClass"
          />
        </Field>
        <Field label="Chương Trình · Program" required>
          <select
            className={inputClassName}
            name="program"
            onChange={(event) => setProgram(event.target.value as VSLProgram | '')}
            required
            value={program}
          >
            <option value="">Choose a program</option>
            {VSL_PROGRAM_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        The sibling tuition position is assigned from your family’s student records and cannot be
        changed here.
      </p>
      <TuitionSchedule childOrder={childOrder} program={program} />
    </>
  )
}

function ParentAffirmation() {
  return (
    <fieldset>
      <legend className="sr-only">Parent affirmation</legend>
      <ol className="space-y-3 rounded-xl border border-border bg-muted/25 p-5 text-sm leading-6 text-muted-foreground sm:p-6">
        {affirmations.map((affirmation, index) => (
          <li className="flex gap-3" key={affirmation}>
            <span className="font-semibold text-primary">{index + 1}.</span>
            <span>{affirmation}</span>
          </li>
        ))}
      </ol>
      <label className="mt-5 flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/[0.035] p-4 text-sm font-semibold leading-6 text-foreground">
        <input
          className="mt-1 h-4 w-4 shrink-0 accent-primary"
          name="affirmationAccepted"
          type="checkbox"
          required
        />
        <span>
          I have reviewed this registration and agree to all six parent affirmations above.{' '}
          <span className="text-primary" aria-hidden="true">
            *
          </span>
        </span>
      </label>
      <Field
        className="mt-5"
        label="Chữ Ký Điện Tử · Parent’s Full Name"
        hint="Typing your full name records your electronic acknowledgment."
        required
      >
        <input className={inputClassName} name="parentSignatureName" autoComplete="name" required />
      </Field>
    </fieldset>
  )
}

function ReturningFamilyAccess({
  onBack,
  onDevelopmentAccess,
}: {
  onBack: () => void
  onDevelopmentAccess: (url: string) => void
}) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [developmentAccessURL, setDevelopmentAccessURL] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const form = event.currentTarget
      const response = await fetch('/api/vsl-family-access', {
        body: JSON.stringify(formValues(form)),
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      })
      const data = await readResponse<{ developmentAccessURL?: string }>(response)
      if (!response.ok)
        throw new Error(data.message || 'The access request could not be sent. Please try again.')

      setConfirmation(
        data.message ||
        'If those details match an active family, a secure access link will be sent by email.',
      )
      setDevelopmentAccessURL(data.developmentAccessURL || '')
      form.reset()
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'The access request could not be sent. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (confirmation) {
    return (
      <div className="py-4 text-center" role="status">
        <ShieldCheck
          aria-hidden="true"
          className="mx-auto h-12 w-12 text-primary"
          strokeWidth={1.5}
        />
        <h3 className="mt-5 font-serif text-3xl font-semibold text-foreground">Check your email</h3>
        <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-muted-foreground">
          {confirmation}
        </p>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
          For your family’s privacy, this confirmation is the same whether or not the details
          matched. The link is single-use and expires shortly.
        </p>
        {developmentAccessURL ? (
          <a
            className={`${primaryButtonClassName} mt-6`}
            href={developmentAccessURL}
            onClick={(event) => {
              event.preventDefault()
              onDevelopmentAccess(developmentAccessURL)
            }}
          >
            Continue with Local Test Link
          </a>
        ) : null}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button className={secondaryButtonClassName} onClick={onBack} type="button">
            Back to registration
          </button>
          <button
            className={secondaryButtonClassName}
            onClick={() => {
              setConfirmation('')
              setDevelopmentAccessURL('')
            }}
            type="button"
          >
            Send another request
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <button
        className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={onBack}
        type="button"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Choose a different path
      </button>
      <div className="mt-6 flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <KeyRound aria-hidden="true" className="h-5 w-5" />
        </span>
        <div>
          <h3 className="font-serif text-2xl font-semibold text-foreground">Returning Family</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Enter your Parish Family ID or School Family ID and a verified parent email already on file.
            We will email a secure, temporary link—no password to remember.
          </p>
        </div>
      </div>
      <form className="mt-7" onSubmit={handleSubmit}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Family ID"
            hint="Enter your Parish Family ID or VSL School Family ID."
            required
          >
            <input
              className={inputClassName}
              name="familyIdentifier"
              autoCapitalize="characters"
              autoComplete="off"
              required
            />
          </Field>
          <Field label="Verified Parent Email" required>
            <input
              className={inputClassName}
              name="email"
              type="email"
              autoComplete="email"
              required
            />
          </Field>
        </div>
        <Honeypot />
        <ErrorMessage message={error} />
        <button
          className={`${primaryButtonClassName} mt-7 w-full sm:w-auto`}
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? (
            <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <LockKeyhole aria-hidden="true" className="h-4 w-4" />
          )}
          {isSubmitting ? 'Sending secure link…' : 'Email My Secure Link'}
        </button>
      </form>
    </div>
  )
}

function NewFamilyForm({
  onUseReturning,
  onVerificationRequested,
}: {
  onUseReturning: () => void
  onVerificationRequested: (request: RegistrationVerificationRequest) => void
}) {
  const [program, setProgram] = useState<VSLProgram | ''>('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [returningConflict, setReturningConflict] = useState(false)
  const childOrder = getVSLTuitionOrder(1)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setReturningConflict(false)

    const form = event.currentTarget
    const formData = new FormData(form)
    const values: Record<string, unknown> = Object.fromEntries(formData.entries())
    if (!hasValidHousehold(values)) {
      setError('Please provide at least one parent or guardian name and one valid parent email.')
      return
    }

    values.firstCommunion = formData.has('firstCommunion')
    values.affirmationAccepted = formData.has('affirmationAccepted')
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/vsl-registration', {
        body: JSON.stringify(values),
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      })
      const data = await readResponse<{
        developmentVerificationURL?: string
        verificationRequired?: boolean
      }>(response)
      if (response.ok && response.status === 202 && data.verificationRequired) {
        onVerificationRequested({
          developmentVerificationURL: data.developmentVerificationURL,
          message:
            data.message ||
            'Please check your email and use the secure link to confirm this registration.',
        })
        return
      }
      if (data.code === 'RETURNING_FAMILY') setReturningConflict(true)
      throw new Error(
        data.message || 'The verification email could not be prepared. Please try again.',
      )
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Registration could not be submitted. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Notice>
        Welcome. This begins your family’s first registration. After email confirmation, school
        staff will verify the Parish Family ID before activating the long-term family and student
        records.
      </Notice>
      <div className="mt-9">
        <SectionHeading number="01">Gia Đình · Household & Parents</SectionHeading>
        <HouseholdFields includeFamilyID />
      </div>
      <div className="mt-10">
        <SectionHeading number="02">Học Sinh · First Student</SectionHeading>
        <StudentFields />
      </div>
      <div className="mt-10">
        <SectionHeading number="03">Lớp Học · Classes</SectionHeading>
        <ClassAndTuitionFields childOrder={childOrder} program={program} setProgram={setProgram} />
      </div>
      <div className="mt-10">
        <SectionHeading number="04">Cam Kết · Parent Affirmation</SectionHeading>
        <ParentAffirmation />
      </div>
      <Honeypot />
      <ErrorMessage message={error} />
      {returningConflict ? (
        <button
          className={`${secondaryButtonClassName} mt-4`}
          onClick={onUseReturning}
          type="button"
        >
          Continue as a returning family
        </button>
      ) : null}
      <button
        className={`${primaryButtonClassName} mt-7 w-full sm:w-auto`}
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" /> : null}
        {isSubmitting ? 'Sending first registration…' : 'Send First Registration'}
      </button>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        Enrollment is confirmed after school review. Tuition and certificates are handled directly
        with school staff.
      </p>
    </form>
  )
}

function HouseholdEditor({
  family,
  onSaved,
}: {
  family: FamilyDetails
  onSaved: () => Promise<void>
}) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    const values = formValues(event.currentTarget)
    if (!hasValidHousehold(values)) {
      setError('Please provide at least one parent or guardian name and one valid parent email.')
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch('/api/vsl-family-profile', {
        body: JSON.stringify(values),
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      })
      const data = await readResponse<Record<string, never>>(response)
      if (!response.ok) throw new Error(data.message || 'Family information could not be updated.')
      setMessage(data.message || 'Family information updated.')
      await onSaved()
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Family information could not be updated.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <details className="group overflow-hidden rounded-xl border border-border bg-background/75">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/45 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-serif text-lg font-semibold text-foreground">
            Household & contacts
          </span>
          <span className="mt-1 block text-xs leading-5 text-muted-foreground">
            Review only what has changed this year.
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className="h-5 w-5 shrink-0 text-primary transition-transform group-open:rotate-180"
        />
      </summary>
      <form className="border-t border-border px-5 py-6" onSubmit={handleSubmit}>
        <HouseholdFields family={family} includeFamilyID={false} lockEmails />
        {message ? (
          <p className="mt-5 text-sm font-semibold text-primary" role="status">
            {message}
          </p>
        ) : null}
        <ErrorMessage message={error} />
        <button
          className={`${secondaryButtonClassName} mt-6`}
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? (
            <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : null}
          {isSubmitting ? 'Saving…' : 'Save Household Changes'}
        </button>
      </form>
    </details>
  )
}

function StudentEnrollmentForm({
  siblingOrder,
  student,
  onSubmitted,
}: {
  siblingOrder: number
  student: StudentProfile | null
  onSubmitted: (result: SubmissionResult) => Promise<void>
}) {
  const defaultProgram =
    student?.currentEnrollment?.program || student?.previousEnrollment?.program || ''
  const [program, setProgram] = useState<VSLProgram | ''>(defaultProgram)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const childOrder = getVSLTuitionOrder(siblingOrder)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    const formData = new FormData(event.currentTarget)
    const values: Record<string, unknown> = Object.fromEntries(formData.entries())
    values.firstCommunion = formData.has('firstCommunion')
    values.affirmationAccepted = formData.has('affirmationAccepted')
    if (student) values.studentID = student.id

    try {
      const response = await fetch('/api/vsl-registration', {
        body: JSON.stringify(values),
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      })
      const data = await readResponse<Partial<SubmissionResult>>(response)
      if (!response.ok || !data.reference || typeof data.expectedTuition !== 'number')
        throw new Error(data.message || 'Registration could not be submitted. Please try again.')
      await onSubmitted({ expectedTuition: data.expectedTuition, reference: data.reference })
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Registration could not be submitted. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="mt-8" onSubmit={handleSubmit}>
      {student?.currentEnrollment ? (
        <Notice>
          This child already has a {VSL_SCHOOL_YEAR} enrollment (
          {student.currentEnrollment.reference}). Review and submit to update it.
        </Notice>
      ) : null}
      <div className={student?.currentEnrollment ? 'mt-9' : ''}>
        <SectionHeading number="01">Học Sinh · Student</SectionHeading>
        <StudentFields student={student} />
      </div>
      <div className="mt-10">
        <SectionHeading number="02">Lớp Học · Classes</SectionHeading>
        <ClassAndTuitionFields
          childOrder={childOrder}
          program={program}
          setProgram={setProgram}
          student={student}
        />
      </div>
      <div className="mt-10">
        <SectionHeading number="03">Cam Kết · Parent Affirmation</SectionHeading>
        <ParentAffirmation />
      </div>
      <Honeypot />
      <ErrorMessage message={error} />
      <button
        className={`${primaryButtonClassName} mt-7 w-full sm:w-auto`}
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" /> : null}
        {isSubmitting
          ? 'Saving registration…'
          : student?.currentEnrollment
            ? 'Confirm Updated Registration'
            : 'Submit Student Registration'}
      </button>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        Payment and any required sacramental certificates will be verified in person by school
        staff.
      </p>
    </form>
  )
}

function CompletionNotice({
  onAddChild,
  onDismiss,
  result,
}: {
  onAddChild: () => void
  onDismiss: () => void
  result: SubmissionResult
}) {
  return (
    <div
      className="rounded-2xl border border-primary/20 bg-primary/[0.045] p-5 sm:p-7"
      role="status"
    >
      <div className="flex items-start gap-4">
        <CheckCircle2
          aria-hidden="true"
          className="mt-0.5 h-8 w-8 shrink-0 text-primary"
          strokeWidth={1.5}
        />
        <div className="min-w-0">
          <h3 className="font-serif text-2xl font-semibold text-foreground">
            Registration received
          </h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Reference <strong className="text-foreground">{result.reference}</strong> · Expected
            tuition <strong className="text-primary">${result.expectedTuition}</strong>
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            The family profile has been refreshed. This registration form is now closed.
          </p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button className={secondaryButtonClassName} onClick={onAddChild} type="button">
          <Plus aria-hidden="true" className="h-4 w-4" /> Add New Child
        </button>
        <button
          className="min-h-11 px-3 text-sm font-semibold text-muted-foreground hover:text-foreground"
          onClick={onDismiss}
          type="button"
        >
          Done for now
        </button>
      </div>
    </div>
  )
}

function FamilyPortal({
  onLogout,
  onRefresh,
  profile,
}: {
  onLogout: () => Promise<void>
  onRefresh: () => Promise<FamilyProfile | null>
  profile: FamilyProfile
}) {
  const [selectedStudentID, setSelectedStudentID] = useState<number | string | null>(() =>
    profile.students.length === 1 ? profile.students[0].id : null,
  )
  const [isAddingChild, setIsAddingChild] = useState(profile.students.length === 0)
  const [result, setResult] = useState<SubmissionResult | null>(null)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const selectedStudent =
    profile.students.find((student) => String(student.id) === String(selectedStudentID)) || null

  function selectStudent(student: StudentProfile) {
    setSelectedStudentID(student.id)
    setIsAddingChild(false)
    setResult(null)
  }

  async function handleSubmitted(submission: SubmissionResult) {
    setResult(submission)
    const refreshed = await onRefresh()
    if (isAddingChild && refreshed?.students.length) {
      setSelectedStudentID(refreshed.students[refreshed.students.length - 1].id)
      setIsAddingChild(false)
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true)
    await onLogout()
    setIsLoggingOut(false)
  }

  const nextSiblingOrder = Math.max(
    1,
    ...profile.students.map((student) => student.siblingOrder + 1),
  )

  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
            Secure Family Portal
          </p>
          <h3 className="mt-2 font-serif text-3xl font-semibold text-foreground">Welcome back</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {profile.family.familyRegistrationType === 'parish' && profile.family.parishFamilyID ? (
              <>
                Parish Family ID{' '}
                <strong className="text-foreground">{profile.family.parishFamilyID}</strong>
                {' · '}
              </>
            ) : (
              <>
                School Family ID{' '}
                <strong className="text-foreground">{profile.family.schoolFamilyID}</strong>
                {' · '}
              </>
            )}
            School year {profile.schoolYear}
          </p>
        </div>
        <button
          className={secondaryButtonClassName}
          disabled={isLoggingOut}
          onClick={handleLogout}
          type="button"
        >
          {isLoggingOut ? (
            <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <LogOut aria-hidden="true" className="h-4 w-4" />
          )}
          {isLoggingOut ? 'Signing out…' : 'Sign Out'}
        </button>
      </div>
      <div className="mt-7">
        <HouseholdEditor
          family={profile.family}
          onSaved={async () => {
            await onRefresh()
          }}
        />
      </div>
      <fieldset className="mt-9">
        <legend className="font-serif text-2xl font-semibold text-foreground">
          Choose a student
        </legend>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {profile.students.length === 1
            ? 'Your child is ready below. Review the saved information and update only what changed.'
            : 'Select a child to review and register, or add a student who is not yet listed.'}
        </p>
        {profile.students.length ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {profile.students.map((student) => {
              const selected = !isAddingChild && String(selectedStudentID) === String(student.id)
              return (
                <label
                  className={`cursor-pointer rounded-xl border p-4 transition focus-within:ring-2 focus-within:ring-ring ${selected ? 'border-primary bg-primary/[0.055] shadow-sm' : 'border-border bg-background hover:border-primary/30'}`}
                  key={student.id}
                >
                  <span className="flex items-start gap-3">
                    <input
                      checked={selected}
                      className="mt-1 h-4 w-4 shrink-0 accent-primary"
                      name="selectedVSLStudent"
                      onChange={() => selectStudent(student)}
                      type="radio"
                    />
                    <span className="min-w-0">
                      <span className="block font-semibold leading-6 text-foreground">
                        {student.studentName}
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                        {student.currentEnrollment
                          ? `${profile.schoolYear} registration received · ${student.currentEnrollment.registrationStatus}`
                          : 'Ready for annual registration'}
                      </span>
                    </span>
                  </span>
                </label>
              )
            })}
          </div>
        ) : null}
        <button
          className={`${secondaryButtonClassName} mt-4 ${isAddingChild ? 'border-primary bg-primary/5' : ''}`}
          onClick={() => {
            setIsAddingChild(true)
            setSelectedStudentID(null)
            setResult(null)
          }}
          type="button"
        >
          <Plus aria-hidden="true" className="h-4 w-4" /> Add a Child
        </button>
      </fieldset>
      {result ? (
        <div className="mt-8">
          <CompletionNotice
            onAddChild={() => {
              setIsAddingChild(true)
              setSelectedStudentID(null)
              setResult(null)
            }}
            onDismiss={() => {
              setResult(null)
              setSelectedStudentID(null)
              setIsAddingChild(false)
            }}
            result={result}
          />
        </div>
      ) : null}
      {!result && (selectedStudent || isAddingChild) ? (
        <div className="mt-9 border-t border-border pt-9">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
            {selectedStudent ? 'Review & Confirm' : 'New Student'}
          </p>
          <h3 className="mt-2 font-serif text-3xl font-semibold text-foreground">
            {selectedStudent?.studentName || 'Add a child'}
          </h3>
          <StudentEnrollmentForm
            key={selectedStudent ? `student-${selectedStudent.id}` : `new-${nextSiblingOrder}`}
            onSubmitted={handleSubmitted}
            siblingOrder={selectedStudent?.siblingOrder || nextSiblingOrder}
            student={selectedStudent}
          />
        </div>
      ) : profile.students.length > 1 ? (
        <div className="mt-7">
          <Notice>Select a child above to open their saved registration information.</Notice>
        </div>
      ) : null}
    </div>
  )
}

function RegistrationVerificationEmail({
  onBack,
  onDevelopmentVerification,
  request,
}: {
  onBack: () => void
  onDevelopmentVerification: (url: string) => void
  request: RegistrationVerificationRequest
}) {
  return (
    <div className="py-5 text-center" role="status">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
        <ShieldCheck aria-hidden="true" className="h-7 w-7" strokeWidth={1.5} />
      </span>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-primary">
        One Secure Step
      </p>
      <h3 className="mt-2 font-serif text-3xl font-semibold text-foreground">Check your email</h3>
      <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-muted-foreground">
        {request.message}
      </p>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
        Open the single-use link and explicitly confirm to send the verified registration to the
        school for Parish Family ID review. The link expires shortly.
      </p>
      {request.developmentVerificationURL ? (
        <div className="mx-auto mt-6 max-w-lg rounded-xl border border-primary/20 bg-primary/[0.035] p-5">
          <p className="text-sm leading-6 text-muted-foreground">
            Local testing does not deliver a real email. This button safely performs the same
            single-use confirmation step on localhost.
          </p>
          <a
            className={`${primaryButtonClassName} mt-4`}
            href={request.developmentVerificationURL}
            onClick={(event) => {
              event.preventDefault()
              onDevelopmentVerification(request.developmentVerificationURL || '')
            }}
          >
            Confirm Email Locally
          </a>
        </div>
      ) : null}
      <div className="mt-7">
        <button className={secondaryButtonClassName} onClick={onBack} type="button">
          Back to registration
        </button>
      </div>
    </div>
  )
}

function RegistrationLinkConfirmation({
  error,
  isSubmitting,
  onCancel,
  onContinue,
}: {
  error: string
  isSubmitting: boolean
  onCancel: () => void
  onContinue: () => Promise<void>
}) {
  return (
    <div className="py-5 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
        <LockKeyhole aria-hidden="true" className="h-7 w-7" strokeWidth={1.5} />
      </span>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-primary">
        Confirm First Registration
      </p>
      <h3 className="mt-2 font-serif text-3xl font-semibold text-foreground">
        Send this registration for school review?
      </h3>
      <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-muted-foreground">
        Your email has been verified. Continue to securely submit the family and first-student
        information you reviewed. School staff will verify the Parish Family ID before activating
        the family profile.
      </p>
      <ErrorMessage message={error} />
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          className={primaryButtonClassName}
          disabled={isSubmitting}
          onClick={onContinue}
          type="button"
        >
          {isSubmitting ? (
            <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <ShieldCheck aria-hidden="true" className="h-4 w-4" />
          )}
          {isSubmitting ? 'Sending for review…' : 'Confirm & Send Securely'}
        </button>
        <button
          className={secondaryButtonClassName}
          disabled={isSubmitting}
          onClick={onCancel}
          type="button"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

function PendingSchoolReview({
  onDone,
  onReturningFamily,
  result,
}: {
  onDone: () => void
  onReturningFamily: () => void
  result: PendingReviewResult
}) {
  return (
    <div className="py-5 text-center" role="status">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
        <CheckCircle2 aria-hidden="true" className="h-7 w-7" strokeWidth={1.5} />
      </span>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-primary">
        Đã Nhận Hồ Sơ · Registration Received
      </p>
      <h3 className="mt-2 font-serif text-3xl font-semibold text-foreground">
        Đang Chờ Nhà Trường Duyệt
      </h3>
      <p className="mt-2 font-serif text-xl font-semibold text-primary">Pending School Review</p>
      <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-muted-foreground">
        Cảm ơn quý phụ huynh. Your email is verified and the registration is safely recorded. School
        staff will now confirm the Parish Family ID before activating your family profile.
      </p>

      <dl className="mx-auto mt-7 max-w-md rounded-xl border border-primary/15 bg-primary/[0.035] p-5 text-left">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-sm text-muted-foreground">Reference</dt>
          <dd className="font-semibold text-foreground">{result.reference}</dd>
        </div>
        <div className="mt-3 flex items-center justify-between gap-4 border-t border-border pt-3">
          <dt className="text-sm text-muted-foreground">Expected tuition</dt>
          <dd className="font-serif text-xl font-semibold text-primary">
            ${result.expectedTuition}
          </dd>
        </div>
      </dl>

      <div className="mx-auto mt-6 max-w-lg rounded-xl border border-border bg-muted/25 p-5 text-left text-sm leading-6 text-muted-foreground">
        <p className="font-semibold text-foreground">What happens next</p>
        <ol className="mt-3 space-y-2">
          <li>1. School staff verifies the Parish Family ID and reviews the registration.</li>
          <li>2. Once approved, the long-term family and student records become active.</li>
          <li>
            3. Future visits use Returning Family to review children and register each new year.
          </li>
        </ol>
      </div>

      {process.env.NODE_ENV === 'development' ? (
        <div className="mx-auto mt-6 max-w-lg rounded-xl border border-primary/20 bg-primary/[0.035] p-5 text-left">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
            Local Testing
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Open the pending family in Admin, verify the Parish Family ID, change its status to
            Active, and save. Then return here and choose Returning Family.
          </p>
          <a
            className={`${primaryButtonClassName} mt-4`}
            href="/admin/collections/school-families"
            rel="noreferrer"
            target="_blank"
          >
            Open Pending Families in Admin
          </a>
        </div>
      ) : null}

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button className={secondaryButtonClassName} onClick={onDone} type="button">
          Done for Now
        </button>
        <button className={secondaryButtonClassName} onClick={onReturningFamily} type="button">
          Returning Family
        </button>
      </div>
      <p className="mx-auto mt-4 max-w-lg text-xs leading-5 text-muted-foreground">
        Returning Family access will work after school approval. Tuition and documents remain an
        in-person process with school staff.
      </p>
    </div>
  )
}

function SecureLinkConfirmation({
  error,
  isSubmitting,
  onCancel,
  onContinue,
}: {
  error: string
  isSubmitting: boolean
  onCancel: () => void
  onContinue: () => Promise<void>
}) {
  return (
    <div className="py-5 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
        <LockKeyhole aria-hidden="true" className="h-7 w-7" strokeWidth={1.5} />
      </span>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-primary">
        Secure Family Access
      </p>
      <h3 className="mt-2 font-serif text-3xl font-semibold text-foreground">
        Continue to your family profile?
      </h3>
      <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-muted-foreground">
        This single-use link will open the family and student information associated with the
        verified email request. Continue only on a device you trust.
      </p>
      <ErrorMessage message={error} />
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          className={primaryButtonClassName}
          disabled={isSubmitting}
          onClick={onContinue}
          type="button"
        >
          {isSubmitting ? (
            <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <ShieldCheck aria-hidden="true" className="h-4 w-4" />
          )}
          {isSubmitting ? 'Opening securely…' : 'Continue Securely'}
        </button>
        <button
          className={secondaryButtonClassName}
          disabled={isSubmitting}
          onClick={onCancel}
          type="button"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

export function VSLRegistrationForm() {
  const [mode, setMode] = useState<PortalMode>('choice')
  const [profile, setProfile] = useState<FamilyProfile | null>(null)
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [accessToken, setAccessToken] = useState('')
  const [registrationToken, setRegistrationToken] = useState('')
  const [isRedeeming, setIsRedeeming] = useState(false)
  const [isConfirmingRegistration, setIsConfirmingRegistration] = useState(false)
  const [accessError, setAccessError] = useState('')
  const [registrationError, setRegistrationError] = useState('')
  const [pendingReviewResult, setPendingReviewResult] = useState<PendingReviewResult | null>(null)
  const [verificationRequest, setVerificationRequest] =
    useState<RegistrationVerificationRequest | null>(null)

  const loadProfile = useCallback(async (): Promise<FamilyProfile | null> => {
    try {
      const response = await fetch('/api/vsl-family-profile', {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
      })
      if (response.status === 401) {
        setProfile(null)
        return null
      }
      const data = await readResponse<FamilyProfile>(response)
      if (!response.ok || !data.family || !Array.isArray(data.students))
        throw new Error(data.message || 'Family information could not be loaded.')
      const nextProfile: FamilyProfile = {
        family: data.family,
        schoolYear: data.schoolYear,
        students: data.students,
      }
      setProfile(nextProfile)
      return nextProfile
    } catch {
      setProfile(null)
      return null
    }
  }, [])

  useEffect(() => {
    const tokens = takeSecureTokensFromCurrentURL()
    if (tokens.accessToken || tokens.registrationToken) {
      queueMicrotask(() => {
        setAccessToken(tokens.accessToken)
        setRegistrationToken(tokens.registrationToken)
        setIsCheckingSession(false)
      })
      return
    }
    queueMicrotask(() => {
      void loadProfile().finally(() => setIsCheckingSession(false))
    })
  }, [loadProfile])

  async function redeemAccessToken() {
    if (!accessToken) return
    setAccessError('')
    setIsRedeeming(true)
    try {
      const response = await fetch('/api/vsl-family-session', {
        body: JSON.stringify({ token: accessToken }),
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      })
      const data = await readResponse<Record<string, never>>(response)
      if (!response.ok) throw new Error(data.message || 'This secure link could not be used.')
      setAccessToken('')
      const loaded = await loadProfile()
      if (!loaded)
        throw new Error('Secure access was confirmed, but the family profile could not be loaded.')
    } catch (error) {
      setAccessError(error instanceof Error ? error.message : 'This secure link could not be used.')
    } finally {
      setIsRedeeming(false)
    }
  }

  async function confirmFirstRegistration() {
    if (!registrationToken) return
    setRegistrationError('')
    setIsConfirmingRegistration(true)

    try {
      const response = await fetch('/api/vsl-registration-session', {
        body: JSON.stringify({ token: registrationToken }),
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      })
      const data = await readResponse<Partial<PendingReviewResult>>(response)
      if (
        !response.ok ||
        data.pendingReview !== true ||
        !data.reference ||
        typeof data.expectedTuition !== 'number'
      ) {
        throw new Error(data.message || 'This registration link could not be confirmed.')
      }

      setRegistrationToken('')
      setVerificationRequest(null)
      setPendingReviewResult({
        expectedTuition: data.expectedTuition,
        pendingReview: true,
        reference: data.reference,
      })
      setMode('choice')
    } catch (error) {
      setRegistrationError(
        error instanceof Error ? error.message : 'This registration link could not be confirmed.',
      )
    } finally {
      setIsConfirmingRegistration(false)
    }
  }

  async function logout() {
    try {
      await fetch('/api/vsl-family-logout', {
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      })
    } finally {
      setProfile(null)
      setMode('choice')
      setPendingReviewResult(null)
      setVerificationRequest(null)
    }
  }

  function beginDevelopmentAccess(url: string) {
    const token = tokenFromSharedURL(url, 'vslAccess')
    if (!token) return
    setAccessError('')
    setAccessToken(token)
    setMode('choice')
  }

  function beginDevelopmentRegistrationVerification(url: string) {
    const token = tokenFromSharedURL(url, 'vslRegistration')
    if (!token) return
    setRegistrationError('')
    setRegistrationToken(token)
    setVerificationRequest(null)
    setMode('choice')
  }

  if (isCheckingSession)
    return (
      <div
        className="flex min-h-48 items-center justify-center gap-3 text-sm font-semibold text-muted-foreground"
        role="status"
      >
        <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin text-primary" /> Checking
        for secure family access…
      </div>
    )
  if (registrationToken)
    return (
      <RegistrationLinkConfirmation
        error={registrationError}
        isSubmitting={isConfirmingRegistration}
        onCancel={() => {
          setRegistrationToken('')
          setRegistrationError('')
          void loadProfile()
        }}
        onContinue={confirmFirstRegistration}
      />
    )
  if (accessToken)
    return (
      <SecureLinkConfirmation
        error={accessError}
        isSubmitting={isRedeeming}
        onCancel={() => {
          setAccessToken('')
          setAccessError('')
          void loadProfile()
        }}
        onContinue={redeemAccessToken}
      />
    )
  if (pendingReviewResult)
    return (
      <PendingSchoolReview
        onDone={() => {
          setPendingReviewResult(null)
          setMode('choice')
        }}
        onReturningFamily={() => {
          setPendingReviewResult(null)
          setMode('returning')
        }}
        result={pendingReviewResult}
      />
    )
  if (profile) return <FamilyPortal onLogout={logout} onRefresh={loadProfile} profile={profile} />
  if (verificationRequest)
    return (
      <RegistrationVerificationEmail
        onBack={() => {
          setVerificationRequest(null)
          setMode('choice')
        }}
        onDevelopmentVerification={beginDevelopmentRegistrationVerification}
        request={verificationRequest}
      />
    )
  if (mode === 'returning')
    return (
      <ReturningFamilyAccess
        onBack={() => setMode('choice')}
        onDevelopmentAccess={beginDevelopmentAccess}
      />
    )
  if (mode === 'new') {
    return (
      <div>
        <button
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => setMode('choice')}
          type="button"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Choose a different path
        </button>
        <NewFamilyForm
          onUseReturning={() => setMode('returning')}
          onVerificationRequested={setVerificationRequest}
        />
      </div>
    )
  }

  return (
    <div>
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Begin Here</p>
        <h3 className="mt-3 font-serif text-3xl font-semibold text-foreground">
          Choose your family’s path
        </h3>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
          Returning families review saved information and change only what is new. First-time
          families begin one household record for school review and future yearly registration.
        </p>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <button
          className="group rounded-2xl border border-border bg-background p-6 text-left transition hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => setMode('returning')}
          type="button"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
            <UsersRound aria-hidden="true" className="h-6 w-6" strokeWidth={1.6} />
          </span>
          <span className="mt-5 block font-serif text-2xl font-semibold text-foreground">
            Returning Family
          </span>
          <span className="mt-2 block text-sm leading-6 text-muted-foreground">
            Receive a secure email link, choose a child, review saved details, and confirm this
            year.
          </span>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary">
            Access family profile <KeyRound aria-hidden="true" className="h-4 w-4" />
          </span>
        </button>
        <button
          className="group rounded-2xl border border-border bg-background p-6 text-left transition hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => setMode('new')}
          type="button"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
            <UserRoundPlus aria-hidden="true" className="h-6 w-6" strokeWidth={1.6} />
          </span>
          <span className="mt-5 block font-serif text-2xl font-semibold text-foreground">
            New Family
          </span>
          <span className="mt-2 block text-sm leading-6 text-muted-foreground">
            Submit the household and first student for Parish Family ID review and approval.
          </span>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary">
            Start first registration <Plus aria-hidden="true" className="h-4 w-4" />
          </span>
        </button>
      </div>
      <div className="mt-6 flex items-start gap-3 rounded-xl bg-muted/30 p-4 text-xs leading-5 text-muted-foreground">
        <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        Student and family information is stored in protected school records. Emails contain only
        brief confirmation details; tuition and documents are handled in person.
      </div>
    </div>
  )
}
