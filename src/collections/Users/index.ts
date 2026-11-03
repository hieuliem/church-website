import type { CollectionConfig } from 'payload'
import { CALENDAR_GROUP_OPTIONS } from '@/features/calendar/calendarGroups'

import {
  canReadUsers,
  canUpdateUsers,
  getUserRole,
  hasRole,
  isAdministratorField,
  userRoles,
} from '../../access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    admin: ({ req }) => Boolean(req.user),
    create: async ({ req }) => {
      if (hasRole(req.user, ['administrator'])) return true
      const users = await req.payload.count({ collection: 'users', overrideAccess: true })
      return users.totalDocs === 0
    },
    delete: async ({ id, req }) => {
      if (!hasRole(req.user, ['administrator']) || !id || String(req.user?.id) === String(id)) {
        return false
      }

      const target = await req.payload.findByID({
        collection: 'users',
        id,
        overrideAccess: true,
      })
      if (getUserRole(target) !== 'administrator') return true

      const admins = await req.payload.count({
        collection: 'users',
        overrideAccess: true,
        where: { role: { equals: 'administrator' } },
      })
      return admins.totalDocs > 1
    },
    read: canReadUsers,
    update: canUpdateUsers,
  },
  admin: {
    defaultColumns: ['name', 'email', 'role'],
    hidden: ({ user }) => !hasRole(user, ['administrator']),
    useAsTitle: 'name',
  },
  auth: true,
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'contributor',
      saveToJWT: true,
      access: {
        create: isAdministratorField,
        update: isAdministratorField,
      },
      admin: {
        description: 'Controls which areas of the parish publishing system this person may use.',
        position: 'sidebar',
      },
      options: [
        { label: 'Administrator', value: userRoles[0] },
        { label: 'Editor', value: userRoles[1] },
        { label: 'Calendar Manager', value: userRoles[2] },
        { label: 'Calendar Contributor', value: userRoles[3] },
        { label: 'Contributor', value: userRoles[4] },
        { label: 'Group Manager', value: userRoles[5] },
        { label: 'Hymns Manager', value: userRoles[6] },
        { label: 'School Manager', value: userRoles[7] },
        { label: 'School Teacher', value: userRoles[8] },
      ],
    },
    {
      name: 'managedCalendarGroup',
      type: 'select',
      label: 'Managed Calendar Group',
      options: [...CALENDAR_GROUP_OPTIONS],
      saveToJWT: true,
      access: { create: isAdministratorField, update: isAdministratorField },
      admin: {
        condition: (_, siblingData) =>
          siblingData.role === 'group-manager' || siblingData.role === 'hymns-manager',
        description:
          'The calendar group this Group Manager or Hymns Manager is allowed to administer.',
        position: 'sidebar',
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        if (operation === 'create') {
          const users = await req.payload.count({ collection: 'users', overrideAccess: true })
          if (users.totalDocs === 0) data.role = 'administrator'
          return data
        }

        if (
          getUserRole(originalDoc) === 'administrator' &&
          data.role &&
          data.role !== 'administrator'
        ) {
          const admins = await req.payload.count({
            collection: 'users',
            overrideAccess: true,
            where: { role: { equals: 'administrator' } },
          })
          if (admins.totalDocs <= 1) {
            throw new Error('The final Administrator cannot be assigned a different role.')
          }
        }

        return data
      },
    ],
  },
  timestamps: true,
}
