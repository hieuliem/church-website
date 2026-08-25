import { randomUUID } from 'node:crypto'

import type { CollectionConfig, Where } from 'payload'

import { canManageSchool, hideUnless } from '@/access/roles'
import { vslEncryptedFieldHooks } from '@/features/school-registration/encryption'
import {
  VSL_AFFIRMATION_VERSION,
  getVSLExpectedTuition,
  VSL_CHILD_ORDER_OPTIONS,
  VSL_PROGRAM_OPTIONS,
  VSL_SCHOOL_YEAR,
} from '@/features/school-registration/tuition'

const dayOnly = {
  pickerAppearance: 'dayOnly' as const,
  displayFormat: 'MMMM d, yyyy',
}

function activeClassFilter(program: 'catechism' | 'vietnamese', schoolYear: unknown): Where {
  return {
    and: [
      { program: { equals: program } },
      { schoolYear: { equals: String(schoolYear || VSL_SCHOOL_YEAR) } },
      { active: { equals: true } },
    ],
  }
}

export const SchoolEnrollments: CollectionConfig = {
  slug: 'school-enrollments',
  indexes: [{ fields: ['student', 'schoolYear'], unique: true }],
  labels: {
    singular: 'School Enrollment',
    plural: 'School Enrollments',
  },
  admin: {
    hidden: ({ user }) => hideUnless(user, ['administrator', 'school-manager']),
    group: 'School Ministry',
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'student', 'schoolYear', 'registrationStatus', 'expectedTuition'],
    description: 'One enrollment record per student and school year.',
  },
  access: {
    create: canManageSchool,
    delete: () => false,
    read: canManageSchool,
    update: canManageSchool,
  },
  fields: [
    {
      name: 'reference',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'registrationStatus',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      admin: { position: 'sidebar' },
      options: [
        { label: 'New', value: 'new' },
        { label: 'Family Contacted', value: 'contacted' },
        { label: 'Documents Pending', value: 'documents-pending' },
        { label: 'Payment Pending', value: 'payment-pending' },
        { label: 'Complete', value: 'complete' },
        { label: 'Withdrawn', value: 'withdrawn' },
      ],
    },
    {
      name: 'schoolYear',
      type: 'text',
      required: true,
      defaultValue: VSL_SCHOOL_YEAR,
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'family',
      type: 'relationship',
      relationTo: 'school-families',
      required: true,
      index: true,
    },
    {
      name: 'student',
      type: 'relationship',
      relationTo: 'school-students',
      required: true,
      index: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Classes & Affirmation',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'previousCatechismClass',
                  type: 'text',
                  label: 'Lớp Giáo Lý Năm Trước · Previous Catechism',
                },
                {
                  name: 'requestedCatechismClass',
                  type: 'text',
                  label: 'Lớp Giáo Lý Năm Nay · Requested Catechism',
                },
              ],
            },
            {
              name: 'previousVietnameseClass',
              type: 'text',
              label: 'Lớp Việt Ngữ Năm Trước · Previous Vietnamese',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'program',
                  type: 'select',
                  label: 'Chương Trình · Program',
                  required: true,
                  options: [...VSL_PROGRAM_OPTIONS],
                },
                {
                  name: 'childOrder',
                  type: 'select',
                  label: 'Thứ Tự Con Ghi Danh · Child Order',
                  required: true,
                  options: [...VSL_CHILD_ORDER_OPTIONS],
                },
              ],
            },
            {
              name: 'expectedTuition',
              type: 'number',
              label: 'Học Phí Dự Kiến · Expected Tuition',
              required: true,
              admin: { readOnly: true },
            },
            {
              name: 'affirmationAccepted',
              type: 'checkbox',
              label: 'Parent affirmation accepted',
              required: true,
            },
            {
              name: 'affirmationVersion',
              type: 'text',
              label: 'Affirmation Version',
              required: true,
              defaultValue: VSL_AFFIRMATION_VERSION,
              admin: { readOnly: true },
            },
            {
              name: 'affirmationAcceptedAt',
              type: 'date',
              label: 'Affirmation Accepted At',
              required: true,
              admin: { readOnly: true },
            },
            {
              name: 'parentSignatureName',
              type: 'text',
              label: 'Chữ Ký Điện Tử · Parent Signature Name',
              required: true,
              hooks: vslEncryptedFieldHooks,
            },
          ],
        },
        {
          label: 'Confirmed Class Placement',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'catechismClass',
                  type: 'relationship',
                  label: 'Lớp Giáo Lý · Confirmed Catechism Class',
                  relationTo: 'school-classes',
                  filterOptions: ({ data }) => activeClassFilter('catechism', data.schoolYear),
                },
                {
                  name: 'vietnameseClass',
                  type: 'relationship',
                  label: 'Lớp Việt Ngữ · Confirmed Vietnamese Class',
                  relationTo: 'school-classes',
                  filterOptions: ({ data }) => activeClassFilter('vietnamese', data.schoolYear),
                },
              ],
            },
            {
              type: 'ui',
              name: 'classPlacementHelp',
              admin: {
                components: {
                  Field: '/admin/fields/ClassPlacementHelp#ClassPlacementHelp',
                },
              },
            },
          ],
        },
        {
          label: 'Office Use',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'paymentStatus',
                  type: 'select',
                  defaultValue: 'unpaid',
                  options: [
                    { label: 'Unpaid', value: 'unpaid' },
                    { label: 'Received', value: 'received' },
                    { label: 'Waived', value: 'waived' },
                  ],
                },
                {
                  name: 'paymentMethod',
                  type: 'select',
                  options: [
                    { label: 'Cash', value: 'cash' },
                    { label: 'Check', value: 'check' },
                    { label: 'Other', value: 'other' },
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'checkNumber', type: 'text', hooks: vslEncryptedFieldHooks },
                { name: 'amountPaid', type: 'number', min: 0 },
                {
                  name: 'paymentReceivedAt',
                  type: 'date',
                  admin: { date: dayOnly },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'certificatesRequired',
                  type: 'checkbox',
                  label: 'Baptism / First Communion Certificates Required',
                },
                {
                  name: 'certificatesVerified',
                  type: 'checkbox',
                  label: 'Certificates Verified',
                },
              ],
            },
            {
              name: 'staffNotes',
              type: 'textarea',
              admin: { rows: 5 },
              hooks: vslEncryptedFieldHooks,
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (!data) return data

        if (!data.reference) {
          data.reference = `VSL-${String(data.schoolYear || VSL_SCHOOL_YEAR).slice(0, 4)}-${randomUUID().slice(0, 8).toUpperCase()}`
        }

        const expectedTuition = getVSLExpectedTuition(data.program, data.childOrder)
        if (expectedTuition !== null) data.expectedTuition = expectedTuition
        if (!data.affirmationVersion) data.affirmationVersion = VSL_AFFIRMATION_VERSION
        if (data.affirmationAccepted && !data.affirmationAcceptedAt) {
          data.affirmationAcceptedAt = new Date().toISOString()
        }
        return data
      },
    ],
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        // The public portal validates family ownership before its transaction begins. Its newly
        // created student is not always visible to a nested hook query until that transaction commits.
        if (req.context.vslPortal === true) return data

        const selectedStudent = data.student ?? originalDoc?.student
        const selectedFamily = data.family ?? originalDoc?.family
        const studentID =
          typeof selectedStudent === 'object' ? selectedStudent?.id : selectedStudent
        const familyID = typeof selectedFamily === 'object' ? selectedFamily?.id : selectedFamily
        const schoolYear = data.schoolYear || originalDoc?.schoolYear

        if (!studentID || !familyID || !schoolYear) return data

        for (const [field, program] of [
          ['catechismClass', 'catechism'],
          ['vietnameseClass', 'vietnamese'],
        ] as const) {
          const selected = Object.prototype.hasOwnProperty.call(data, field)
            ? data[field]
            : originalDoc?.[field]
          const classID = typeof selected === 'object' ? selected?.id : selected
          if (!classID) continue
          const schoolClass = await req.payload.findByID({
            collection: 'school-classes',
            id: classID,
            overrideAccess: true,
          })
          if (schoolClass.program !== program || schoolClass.schoolYear !== schoolYear) {
            throw new Error(
              `The selected ${program === 'catechism' ? 'Giáo Lý' : 'Việt Ngữ'} class must belong to this enrollment's school year and program.`,
            )
          }
        }

        const student = await req.payload.findByID({
          collection: 'school-students',
          id: studentID,
          overrideAccess: true,
        })
        const studentFamilyID =
          typeof student.family === 'object' ? student.family.id : student.family

        if (String(studentFamilyID) !== String(familyID)) {
          throw new Error('The selected student does not belong to the selected family.')
        }

        const existing = await req.payload.find({
          collection: 'school-enrollments',
          limit: 1,
          overrideAccess: true,
          where: {
            and: [
              { student: { equals: studentID } },
              { schoolYear: { equals: schoolYear } },
              ...(operation === 'update' && originalDoc?.id
                ? [{ id: { not_equals: originalDoc.id } }]
                : []),
            ],
          },
        })

        if (existing.totalDocs > 0) {
          throw new Error('This student already has an enrollment for that school year.')
        }

        return data
      },
    ],
  },
  timestamps: true,
}
