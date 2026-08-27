import type { CollectionConfig } from 'payload'

import { canManageSchool, hideUnless } from '@/access/roles'

import { vslSchoolAuditActions, vslSchoolAuditScopes } from '@/features/school-registration/audit'

const deny = () => false

export const SchoolDataAuditEvents: CollectionConfig = {
  slug: 'school-data-audit-events',
  labels: { singular: 'School Data Audit Event', plural: 'School Data Audit' },
  admin: {
    group: 'School Ministry',
    hidden: ({ user }) => hideUnless(user, ['administrator', 'school-manager']),
    useAsTitle: 'action',
    defaultColumns: ['createdAt', 'actor', 'action', 'scope', 'schoolYear', 'recordsAffected'],
    description: 'Read-only history of sensitive VSL school data and administrative actions.',
  },
  access: { create: deny, delete: deny, read: canManageSchool, update: deny },
  fields: [
    { name: 'actor', type: 'relationship', relationTo: 'users', required: true },
    {
      name: 'action',
      type: 'select',
      required: true,
      options: [...vslSchoolAuditActions],
    },
    {
      name: 'scope',
      type: 'select',
      required: true,
      options: [...vslSchoolAuditScopes],
    },
    { name: 'schoolYear', type: 'text', required: true },
    { name: 'recordsAffected', type: 'number', required: true, min: 0 },
    { name: 'workbookFingerprint', type: 'text', admin: { readOnly: true } },
    { name: 'summary', type: 'textarea', admin: { readOnly: true } },
  ],
  timestamps: true,
}
