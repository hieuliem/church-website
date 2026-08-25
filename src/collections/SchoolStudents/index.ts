import type { CollectionConfig } from 'payload'

import { canManageSchool, hideUnless } from '@/access/roles'
import { vslEncryptedFieldHooks } from '@/features/school-registration/encryption'

export const SchoolStudents: CollectionConfig = {
  slug: 'school-students',
  indexes: [{ fields: ['family', 'siblingOrder'], unique: true }],
  labels: {
    singular: 'School Student',
    plural: 'School Students',
  },
  admin: {
    hidden: ({ user }) => hideUnless(user, ['administrator', 'school-manager']),
    group: 'School Ministry',
    useAsTitle: 'studentName',
    defaultColumns: ['studentName', 'family', 'siblingOrder', 'active', 'updatedAt'],
    description: 'Persistent student profiles retained across yearly enrollments.',
  },
  access: {
    create: canManageSchool,
    delete: () => false,
    read: canManageSchool,
    update: canManageSchool,
  },
  fields: [
    {
      name: 'family',
      type: 'relationship',
      relationTo: 'school-families',
      required: true,
      index: true,
    },
    {
      name: 'siblingOrder',
      type: 'number',
      label: 'Sibling Order',
      min: 1,
      required: true,
      admin: {
        description: 'Stable family order used for sibling tuition. Fourth and later share a rate.',
        position: 'sidebar',
      },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'studentName',
      type: 'text',
      label: 'Tên Học Sinh · Student Name',
      required: true,
      index: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'baptismalName',
          type: 'text',
          label: 'Tên Thánh · Baptismal Name',
          hooks: vslEncryptedFieldHooks,
        },
        {
          name: 'dateOfBirth',
          type: 'text',
          label: 'Ngày Sinh · Date of Birth',
          required: true,
          hooks: vslEncryptedFieldHooks,
          admin: {
            components: {
              Field: '/admin/fields/EncryptedDateField#EncryptedDateField',
            },
          },
          validate: (value: unknown) =>
            typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
              ? true
              : 'Use the date format YYYY-MM-DD.',
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'baptismDate',
          type: 'text',
          label: 'Ngày Rửa Tội · Baptism Date',
          hooks: vslEncryptedFieldHooks,
          admin: {
            components: {
              Field: '/admin/fields/EncryptedDateField#EncryptedDateField',
            },
          },
          validate: (value: unknown) =>
            !value || (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value))
              ? true
              : 'Use the date format YYYY-MM-DD.',
        },
        {
          name: 'baptismChurch',
          type: 'text',
          label: 'Nhà Thờ Rửa Tội · Baptism Church',
          hooks: vslEncryptedFieldHooks,
        },
      ],
    },
    {
      name: 'firstCommunion',
      type: 'checkbox',
      label: 'Đã Xưng Tội Rước Lễ Lần Đầu · First Communion received',
    },
    {
      name: 'allergies',
      type: 'textarea',
      label: 'Dị Ứng · Allergies / Medical Notes',
      admin: { rows: 3 },
      hooks: vslEncryptedFieldHooks,
    },
  ],
  timestamps: true,
}
