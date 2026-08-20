import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { canManageSiteContent, hideUnless } from '../access/roles'
import { slugField } from 'payload'

export const Categories: CollectionConfig = {
  slug: 'categories',
  access: {
    create: canManageSiteContent,
    delete: canManageSiteContent,
    read: anyone,
    update: canManageSiteContent,
  },
  admin: {
    hidden: ({ user }) => hideUnless(user, ['administrator', 'editor']),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    slugField({
      position: undefined,
    }),
  ],
}
