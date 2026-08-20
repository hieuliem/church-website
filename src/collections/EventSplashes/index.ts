import type { CollectionConfig } from 'payload'

import { canManageSiteContent, hideUnless } from '@/access/roles'

export const EventSplashes: CollectionConfig = {
  slug: 'event-splashes',
  admin: {
    hidden: ({ user }) => hideUnless(user, ['administrator', 'editor']),
    useAsTitle: 'title',
    defaultColumns: ['title', 'enabled', 'startsAt', 'endsAt'],
  },
  access: {
    create: canManageSiteContent,
    delete: canManageSiteContent,
    read: () => true,
    update: canManageSiteContent,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'enabled',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'displayMode',
      type: 'select',
      defaultValue: 'modal',
      options: [
        {
          label: 'Modal Overlay',
          value: 'modal',
        },
        {
          label: 'Homepage Banner',
          value: 'banner',
        },
      ],
      required: true,
    },
    {
      name: 'startsAt',
      type: 'date',
      required: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'endsAt',
      type: 'date',
      required: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'eyebrow',
      type: 'text',
    },
    {
      name: 'heading',
      type: 'text',
      required: true,
    },
    {
      name: 'message',
      type: 'textarea',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'buttonLabel',
      type: 'text',
      defaultValue: 'Learn More',
    },
    {
      name: 'buttonURL',
      type: 'text',
    },
    {
      name: 'dismissible',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'showOnce',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: 'After dismissal, do not show this splash again in the same browser.',
      },
    },
    {
      name: 'priority',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: 'Higher priority appears first when multiple splashes are active.',
      },
    },
  ],
}
