import type { CollectionConfig } from 'payload'

const deny = () => false

export const SchoolFamilyAccessTokens: CollectionConfig = {
  slug: 'school-family-access-tokens',
  admin: { hidden: true },
  access: {
    create: deny,
    delete: deny,
    read: deny,
    update: deny,
  },
  fields: [
    {
      name: 'family',
      type: 'relationship',
      relationTo: 'school-families',
      required: true,
      index: true,
      unique: true,
    },
    {
      name: 'tokenHash',
      type: 'text',
      required: true,
      unique: true,
      index: true,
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
