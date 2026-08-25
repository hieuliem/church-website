import type { CollectionConfig } from 'payload'

import { canManageSchool, getUserRole, hideUnless } from '@/access/roles'
import { vslEncryptedFieldHooks } from '@/features/school-registration/encryption'
import { validateVSLEncryptedEmail } from '@/features/school-registration/validation'

export const SchoolStaff: CollectionConfig = {
  slug: 'school-staff',
  labels: { singular: 'School Staff Member', plural: 'School Staff' },
  admin: {
    defaultColumns: ['displayName', 'ministryRole', 'active', 'updatedAt'],
    description: 'Teachers and assistants available for yearly VSL class assignments.',
    group: 'School Ministry',
    hidden: ({ user }) => hideUnless(user, ['administrator', 'school-manager']),
    useAsTitle: 'displayName',
  },
  access: {
    create: canManageSchool,
    delete: () => false,
    read: canManageSchool,
    update: canManageSchool,
  },
  fields: [
    {
      name: 'userAccount',
      type: 'relationship',
      label: 'Teacher Login Account',
      relationTo: 'users',
      unique: true,
      index: true,
      filterOptions: { role: { equals: 'school-teacher' } },
      admin: {
        description:
          'Optional. Link the School Teacher user account that may sign in and view only this staff member’s assigned classes.',
        position: 'sidebar',
      },
    },
    {
      name: 'displayName',
      type: 'text',
      label: 'Tên Giáo Viên / Trợ Giảng · Display Name',
      required: true,
      index: true,
    },
    {
      name: 'ministryRole',
      type: 'select',
      label: 'Vai Trò · Ministry Role',
      required: true,
      defaultValue: 'teacher',
      options: [
        { label: 'Teacher', value: 'teacher' },
        { label: 'Assistant', value: 'assistant' },
        { label: 'Teacher & Assistant', value: 'teacher-assistant' },
      ],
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
        {
          name: 'email',
          type: 'email',
          label: 'Email (protected)',
          hooks: vslEncryptedFieldHooks,
          validate: validateVSLEncryptedEmail,
        },
        {
          name: 'phone',
          type: 'text',
          label: 'Phone (protected)',
          hooks: vslEncryptedFieldHooks,
        },
      ],
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Internal Notes',
      admin: { rows: 4 },
      hooks: vslEncryptedFieldHooks,
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data && typeof data.email === 'string') data.email = data.email.trim().toLowerCase()
        return data
      },
    ],
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        const selected = Object.prototype.hasOwnProperty.call(data, 'userAccount')
          ? data.userAccount
          : originalDoc?.userAccount
        const userID = typeof selected === 'object' ? selected?.id : selected
        if (!userID) return data
        const user = await req.payload.findByID({
          collection: 'users',
          id: userID,
          overrideAccess: true,
          req,
        })
        if (getUserRole(user) !== 'school-teacher') {
          throw new Error('The linked login account must have the School Teacher role.')
        }
        return data
      },
    ],
  },
  timestamps: true,
}
