import type { CollectionConfig } from 'payload'

import { canManageSchool, hideUnless } from '@/access/roles'

const dayOnly = {
  pickerAppearance: 'dayOnly' as const,
  displayFormat: 'MMMM d, yyyy',
}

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
        },
        {
          name: 'dateOfBirth',
          type: 'date',
          label: 'Ngày Sinh · Date of Birth',
          required: true,
          admin: { date: dayOnly },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'baptismDate',
          type: 'date',
          label: 'Ngày Rửa Tội · Baptism Date',
          admin: { date: dayOnly },
        },
        {
          name: 'baptismChurch',
          type: 'text',
          label: 'Nhà Thờ Rửa Tội · Baptism Church',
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
    },
  ],
  timestamps: true,
}
