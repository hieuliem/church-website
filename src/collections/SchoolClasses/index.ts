import type { CollectionConfig } from 'payload'

import { canManageSchool, hideUnless } from '@/access/roles'
import { VSL_SCHOOL_YEAR } from '@/features/school-registration/tuition'

function relationID(value: unknown): string {
  if (value && typeof value === 'object' && 'id' in value) return String(value.id)
  return String(value ?? '')
}

export const SchoolClasses: CollectionConfig = {
  slug: 'school-classes',
  indexes: [{ fields: ['schoolYear', 'program', 'className'], unique: true }],
  labels: { singular: 'School Class', plural: 'School Classes' },
  admin: {
    defaultColumns: ['className', 'program', 'schoolYear', 'leadTeacher', 'room', 'active'],
    description: 'Confirmed Giáo Lý and Việt Ngữ classes, teachers, and assistants by school year.',
    group: 'School Ministry',
    hidden: ({ user }) => hideUnless(user, ['administrator', 'school-manager']),
    useAsTitle: 'className',
  },
  access: {
    create: canManageSchool,
    delete: () => false,
    read: canManageSchool,
    update: canManageSchool,
  },
  fields: [
    {
      name: 'className',
      type: 'text',
      label: 'Tên Lớp · Class Name',
      required: true,
      index: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'program',
          type: 'select',
          label: 'Chương Trình · Program',
          required: true,
          options: [
            { label: 'Giáo Lý · Catechism', value: 'catechism' },
            { label: 'Việt Ngữ · Vietnamese', value: 'vietnamese' },
          ],
        },
        {
          name: 'level',
          type: 'text',
          label: 'Khối / Cấp · Grade or Level',
        },
      ],
    },
    {
      name: 'schoolYear',
      type: 'text',
      label: 'Niên Học · School Year',
      required: true,
      defaultValue: VSL_SCHOOL_YEAR,
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    {
      type: 'row',
      fields: [
        { name: 'room', type: 'text', label: 'Phòng · Room' },
        { name: 'meetingTime', type: 'text', label: 'Giờ Học · Meeting Time' },
      ],
    },
    {
      name: 'leadTeacher',
      type: 'relationship',
      label: 'Giáo Viên · Teacher',
      relationTo: 'school-staff',
      filterOptions: { active: { equals: true } },
    },
    {
      name: 'assistants',
      type: 'relationship',
      label: 'Trợ Giảng · Assistants',
      relationTo: 'school-staff',
      hasMany: true,
      filterOptions: { active: { equals: true } },
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Class Notes',
      admin: { rows: 4 },
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data, originalDoc }) => {
        if (!data) return data
        const selectedTeacher = Object.prototype.hasOwnProperty.call(data, 'leadTeacher')
          ? data.leadTeacher
          : originalDoc?.leadTeacher
        const selectedAssistants = Object.prototype.hasOwnProperty.call(data, 'assistants')
          ? data.assistants
          : originalDoc?.assistants
        const teacher = relationID(selectedTeacher)
        const assistants = Array.isArray(selectedAssistants)
          ? selectedAssistants.map(relationID).filter(Boolean)
          : []
        if (teacher && assistants.includes(teacher)) {
          throw new Error('The lead teacher should not also be selected as an assistant.')
        }
        if (new Set(assistants).size !== assistants.length) {
          throw new Error('Each assistant may be selected only once.')
        }
        return data
      },
    ],
  },
  timestamps: true,
}
