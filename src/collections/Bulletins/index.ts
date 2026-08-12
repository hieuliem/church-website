import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'

import { revalidateBulletin, revalidateBulletinDelete } from './hooks/revalidateBulletins'

export const Bulletins: CollectionConfig<'bulletins'> = {
  slug: 'bulletins',

  labels: {
    singular: 'Bulletin',
    plural: 'Bulletins',
  },

  admin: {
    group: 'Parish Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'issueDate', '_status', 'updatedAt'],
    description: 'Publish the current parish bulletin and maintain the public archive.',
  },

  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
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
  },

  versions: {
    drafts: {
      autosave: {
        interval: 100,
      },
      schedulePublish: true,
    },
    maxPerDoc: 20,
  },
}
