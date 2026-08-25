import type { CollectionConfig } from 'payload'

import { vslEncryptedFieldHooks } from '@/features/school-registration/encryption'

const deny = () => false

export const SchoolRegistrationDrafts: CollectionConfig = {
  slug: 'school-registration-drafts',
  admin: { hidden: true },
  access: {
    create: deny,
    delete: deny,
    read: deny,
    update: deny,
  },
  fields: [
    {
      name: 'tokenHash',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'parishFamilyID',
      type: 'text',
      required: true,
      index: true,
    },
    {
      name: 'verificationEmail',
      type: 'email',
      required: true,
    },
    {
      name: 'registrationData',
      type: 'textarea',
      required: true,
      hooks: vslEncryptedFieldHooks,
    },
    {
      name: 'expiresAt',
      type: 'date',
      required: true,
      index: true,
    },
  ],
  timestamps: true,
}
