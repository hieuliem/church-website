import type { CollectionConfig } from 'payload'

import {
  canContributeContent,
  canDeleteContent,
  canReadEditorialContent,
  hideUnless,
} from '@/access/roles'

import { revalidateBulletin, revalidateBulletinDelete } from './hooks/revalidateBulletins'
import { forceContributorDraft } from '@/hooks/forceContributorDraft'

export const Bulletins: CollectionConfig<'bulletins'> = {
  slug: 'bulletins',

  labels: {
    singular: 'Bulletin',
    plural: 'Bulletins',
  },

  admin: {
    hidden: ({ user }) => hideUnless(user, ['administrator', 'editor', 'contributor']),
    group: 'Parish Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'issueDate', '_status', 'updatedAt'],
    description: 'Publish the current parish bulletin and maintain the public archive.',
  },

  access: {
    create: canContributeContent,
    delete: canDeleteContent,
    read: canReadEditorialContent,
    update: canContributeContent,
  },

  defaultSort: '-issueDate',

  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: 'Weekly Parish Bulletin',
    },
    {
      name: 'issueDate',
      type: 'date',
      label: 'Issue Date',
      required: true,
      index: true,
      admin: {
        date: {
          pickerAppearance: 'dayOnly',
          displayFormat: 'MMMM d, yyyy',
        },
        position: 'sidebar',
      },
    },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'media',
      label: 'Bulletin PDF',
      required: true,
      filterOptions: {
        mimeType: {
          equals: 'application/pdf',
        },
      },
    },
    {
      name: 'summary',
      type: 'textarea',
      label: 'Short Summary',
      admin: {
        rows: 4,
        description: 'Optional introduction shown in the public bulletin archive.',
      },
    },
  ],

  hooks: {
    afterChange: [revalidateBulletin],
    afterDelete: [revalidateBulletinDelete],
    beforeChange: [forceContributorDraft],
  },

  versions: {
    drafts: {
      autosave: {
        interval: 2000,
      },
      schedulePublish: true,
    },
    maxPerDoc: 20,
  },
}
