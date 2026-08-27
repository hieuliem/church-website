'use client'

import { toast } from '@payloadcms/ui'
import { FormEvent, useState } from 'react'

import {
    VSL_PROGRAM_OPTIONS,
    VSL_SCHOOL_YEAR,
    type VSLProgram,
} from '@/features/school-registration/tuition'

type SubmissionResult = {
    assistedRegistration: true
    emailVerified: false
    enrollmentID: number | string
    expectedTuition: number
    familyID: number | string
    message: string
    pendingReview: true
    reference: string
    schoolFamilyID: string
}

type SubmissionError = {
    code?: string
    familyID?: number | string
    message?: string
    schoolFamilyID?: string
}

class AssistedRegistrationError extends Error {
    familyID?: number | string
    schoolFamilyID?: string

    constructor(message: string, values?: SubmissionError) {
        super(message)

        this.name = 'AssistedRegistrationError'
        this.familyID = values?.familyID
        this.schoolFamilyID = values?.schoolFamilyID
    }
}


type RegistrationType = 'parish' | 'non-parish'

function values(form: HTMLFormElement): Record<string, unknown> {
    return Object.fromEntries(new FormData(form).entries())
}

async function submitRegistration(
    form: HTMLFormElement,
): Promise<SubmissionResult> {
    const response = await fetch('/api/vsl-assisted-registration', {
        body: JSON.stringify(values(form)),
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
        method: 'POST',
    })

    let result: SubmissionResult & { message?: string }

    try {
        result = (await response.json()) as SubmissionResult & {
            message?: string
        }
    } catch {
        throw new Error('The registration service returned an unexpected response.')
    }

    const data = await response.json().catch(() => null)

    if (!data || typeof data !== 'object') {
        throw new Error('The registration service returned an unexpected response.')
    }

    if (!response.ok) {
        const error = data as SubmissionError

        throw new AssistedRegistrationError(
            error.message || 'The assisted registration could not be saved.',
            error,
        )
    }

    return data as SubmissionResult
}

function Field({
    children,
    label,
    required = false,
}: {
    children: React.ReactNode
    label: string
    required?: boolean
}) {
    return (
        <label className="vsl-assisted__field">
            <span>
                {label}
                {required ? <strong aria-hidden="true"> *</strong> : null}
            </span>
            {children}
        </label>
    )
}

export function VSLAssistedRegistrationClient() {
    const [familyRegistrationType, setFamilyRegistrationType] =
        useState<RegistrationType>('parish')

    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState<SubmissionResult | null>(null)

    const [conflict, setConflict] = useState<AssistedRegistrationError | null>(null)

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        setConflict(null)
        setLoading(true)

        const form = event.currentTarget

        if (
            !window.confirm(
                'Create this staff-assisted family registration? Parent portal access will remain disabled until independent email verification.',
            )
        ) {
            return
        }

        setLoading(true)

        try {
            const submission = await submitRegistration(form)
            setResult(submission)
            toast.success('Staff-assisted registration created.')
            form.reset()
            setFamilyRegistrationType('parish')
        } catch (error) {
            if (error instanceof AssistedRegistrationError && error.familyID) {
                setConflict(error)
            } else {
                toast.error(
                    error instanceof Error ? error.message : 'The registration could not be saved.',
                )
            }
        } finally {
            setLoading(false)
        }
    }

    if (result) {
        return (
            <section className="vsl-assisted__success" aria-live="polite">
                <p className="vsl-assisted__eyebrow">REGISTRATION CREATED</p>

                <h2>Family record created successfully</h2>

                <dl>
                    <div>
                        <dt>School Family ID</dt>
                        <dd>{result.schoolFamilyID}</dd>
                    </div>

                    <div>
                        <dt>Enrollment Reference</dt>
                        <dd>{result.reference}</dd>
                    </div>

                    <div>
                        <dt>Expected Tuition</dt>
                        <dd>${result.expectedTuition}</dd>
                    </div>

                    <div>
                        <dt>Family Portal Status</dt>
                        <dd>Not verified</dd>
                    </div>
                </dl>

                <p className="vsl-assisted__security-reminder">
                    Family Portal access remains unavailable until the parent completes independent email
                    verification.
                </p>

                <div className="vsl-assisted__actions">
                    <a href={`/admin/collections/school-families/${result.familyID}`}>
                        Review family record
                    </a>

                    <a href={`/admin/collections/school-enrollments/${result.enrollmentID}`}>
                        Review enrollment
                    </a>

                    <button onClick={() => setResult(null)} type="button">
                        Register another family
                    </button>
                </div>
            </section>
        )
    }

    return (
        <form className="vsl-assisted__form" onSubmit={submit}>
            <section className="vsl-assisted__section">
                <div className="vsl-assisted__section-heading">
                    <span>1</span>
                    <div>
                        <h2>Family Identity</h2>
                        <p>Identify whether the household is registered with the parish.</p>
                    </div>
                </div>

                <fieldset className="vsl-assisted__choice">
                    <legend>Parish Registration</legend>

                    <label>
                        <input
                            checked={familyRegistrationType === 'parish'}
                            name="familyRegistrationType"
                            onChange={() => setFamilyRegistrationType('parish')}
                            type="radio"
                            value="parish"
                        />
                        <span>
                            <strong>Registered Parish Family</strong>
                            <small>The household already has a Parish Family ID.</small>
                        </span>
                    </label>

                    <label>
                        <input
                            checked={familyRegistrationType === 'non-parish'}
                            name="familyRegistrationType"
                            onChange={() => setFamilyRegistrationType('non-parish')}
                            type="radio"
                            value="non-parish"
                        />
                        <span>
                            <strong>Not Registered with the Parish</strong>
                            <small>VSL will generate a permanent School Family ID.</small>
                        </span>
                    </label>
                </fieldset>

                {familyRegistrationType === 'parish' ? (
                    <Field label="Số Danh Bộ · Parish Family ID" required>
                        <input
                            autoCapitalize="characters"
                            autoComplete="off"
                            name="parishFamilyID"
                            required
                        />
                    </Field>
                ) : (
                    <p className="vsl-assisted__info">
                        No Parish Family ID is required for this household.
                    </p>
                )}
            </section>

            <section className="vsl-assisted__section">
                <div className="vsl-assisted__section-heading">
                    <span>2</span>
                    <div>
                        <h2>Household & Parents</h2>
                        <p>Enter the information provided by the parent or guardian.</p>
                    </div>
                </div>

                <div className="vsl-assisted__grid">
                    <Field label="Địa Chỉ · Home Address" required>
                        <textarea name="address" required />
                    </Field>

                    <Field label="Tên Cha · Father’s Name">
                        <input name="fatherName" />
                    </Field>

                    <Field label="Điện Thoại Cha · Father’s Phone">
                        <input name="fatherPhone" type="tel" />
                    </Field>

                    <Field label="Điện Thư Cha · Father’s Email">
                        <input name="fatherEmail" type="email" />
                    </Field>

                    <Field label="Tên Mẹ · Mother’s Name">
                        <input name="motherName" />
                    </Field>

                    <Field label="Điện Thoại Mẹ · Mother’s Phone">
                        <input name="motherPhone" type="tel" />
                    </Field>

                    <Field label="Điện Thư Mẹ · Mother’s Email">
                        <input name="motherEmail" type="email" />
                    </Field>

                    <Field label="Tên Liên Lạc Khẩn Cấp · Emergency Contact" required>
                        <input name="emergencyContactName" required />
                    </Field>

                    <Field label="Điện Thoại Khẩn Cấp · Emergency Phone" required>
                        <input name="emergencyContactPhone" required type="tel" />
                    </Field>
                </div>

                <p className="vsl-assisted__info">
                    Parent contact emails are stored as contact information only. Staff entry does not mark
                    either address as verified.
                </p>
            </section>

            <section className="vsl-assisted__section">
                <div className="vsl-assisted__section-heading">
                    <span>3</span>
                    <div>
                        <h2>Student & Enrollment</h2>
                        <p>Enter the student’s information for {VSL_SCHOOL_YEAR}.</p>
                    </div>
                </div>

                <div className="vsl-assisted__grid">
                    <Field label="Tên Học Sinh · Student Name" required>
                        <input name="studentName" required />
                    </Field>

                    <Field label="Tên Thánh · Baptismal Name">
                        <input name="baptismalName" />
                    </Field>

                    <Field label="Ngày Sinh · Date of Birth" required>
                        <input name="dateOfBirth" required type="date" />
                    </Field>

                    <Field label="Ngày Rửa Tội · Baptism Date">
                        <input name="baptismDate" type="date" />
                    </Field>

                    <Field label="Nơi Rửa Tội · Baptism Church">
                        <input name="baptismChurch" />
                    </Field>

                    <Field label="Chương Trình · Program" required>
                        <select
                            defaultValue={VSL_PROGRAM_OPTIONS[0]?.value as VSLProgram}
                            name="program"
                            required
                        >
                            {VSL_PROGRAM_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </Field>

                    <Field label="Lớp Giáo Lý Năm Trước · Previous Catechism">
                        <input name="previousCatechismClass" />
                    </Field>

                    <Field label="Lớp Giáo Lý Yêu Cầu · Requested Catechism">
                        <input name="requestedCatechismClass" />
                    </Field>

                    <Field label="Lớp Việt Ngữ Năm Trước · Previous Vietnamese">
                        <input name="previousVietnameseClass" />
                    </Field>

                    <Field label="Dị Ứng / Ghi Chú Y Tế · Allergies">
                        <textarea name="allergies" />
                    </Field>

                    <label className="vsl-assisted__checkbox">
                        <input name="firstCommunion" type="checkbox" value="true" />
                        <span>Đã Rước Lễ Lần Đầu · First Communion received</span>
                    </label>
                </div>
            </section>

            <section className="vsl-assisted__section">
                <div className="vsl-assisted__section-heading">
                    <span>4</span>
                    <div>
                        <h2>Parent Affirmation & Assistance Record</h2>
                        <p>Record the parent’s affirmation and why staff assistance was provided.</p>
                    </div>
                </div>

                <label className="vsl-assisted__checkbox">
                    <input
                        name="affirmationAccepted"
                        required
                        type="checkbox"
                        value="true"
                    />
                    <span>
                        Parent or guardian confirms the VSL registration commitments and school expectations.
                    </span>
                </label>

                <Field label="Chữ Ký Phụ Huynh · Parent Signature Name" required>
                    <input name="parentSignatureName" required />
                </Field>

                <Field label="Internal Assistance Note">
                    <textarea
                        maxLength={1000}
                        name="assistanceNote"
                        placeholder="Example: Parent registered in person after Sunday Mass; staff entered the form while parent reviewed the information."
                    />
                </Field>
            </section>

            {conflict ? (
                <section className="vsl-assisted__conflict" role="alert">
                    <p className="vsl-assisted__eyebrow">EXISTING FAMILY FOUND</p>

                    <h2>Do not create another family record</h2>

                    <p>{conflict.message}</p>

                    {conflict.schoolFamilyID ? (
                        <p>
                            <strong>School Family ID:</strong> {conflict.schoolFamilyID}
                        </p>
                    ) : null}

                    <a href={`/admin/collections/school-families/${conflict.familyID}`}>
                        Open existing family record
                    </a>
                </section>
            ) : null}

            <section className="vsl-assisted__submit">
                <div>
                    <strong>Review before submitting</strong>
                    <p>
                        This creates a family, student, and enrollment record and records the staff-assisted
                        action in the VSL audit history.
                    </p>
                </div>

                <button disabled={loading} type="submit">
                    {loading ? 'Creating registration…' : 'Create Assisted Registration'}
                </button>
            </section>
        </form>
    )
}
