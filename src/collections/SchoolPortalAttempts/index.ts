import type { CollectionConfig } from 'payload'

const deny = () => false

export const SchoolPortalAttempts: CollectionConfig = {
  slug: 'school-portal-attempts',
  admin: { hidden: true },
  access: {
    create: deny,
    delete: deny,
    read: deny,
    update: deny,
  },
  fields: [
    { name: 'keyHash', type: 'text', required: true, unique: true, index: true },
    {
      name: 'purpose',
      type: 'select',
      required: true,
      options: [
        { label: 'Access request', value: 'access-request' },
        { label: 'Access redemption', value: 'access-redemption' },
        { label: 'Registration', value: 'registration' },
        { label: 'Registration redemption', value: 'registration-redemption' },
      ],
    },
    { name: 'windowStartedAt', type: 'date', required: true },
    { name: 'attempts', type: 'number', required: true, defaultValue: 1, min: 1 },
  ],
  timestamps: true,
}
