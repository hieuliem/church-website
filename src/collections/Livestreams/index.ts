import type { CollectionConfig } from 'payload'

import { canManageSiteContent, hideUnless } from '@/access/roles'

export const Livestreams: CollectionConfig = {
  slug: 'livestreams',

  labels: {
    singular: 'Livestream',
    plural: 'Livestreams',
  },

  admin: {
    hidden: ({ user }) => hideUnless(user, ['administrator', 'editor']),
    useAsTitle: 'title',
    defaultColumns: ['title', 'startAt', 'endAt', 'enabled', 'updatedAt'],
    group: 'Parish Content',
  },

  access: {
    create: canManageSiteContent,
    delete: canManageSiteContent,
    read: () => true,
    update: canManageSiteContent,
  },

  defaultSort: '-startAt',

  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: 'Sunday Mass Livestream',
    },
    {
      name: 'enabled',
      type: 'checkbox',
      label: 'Enable Livestream',
      defaultValue: true,
      index: true,
    },
    {
      name: 'youtubeURL',
      type: 'text',
      label: 'YouTube Livestream URL',
      required: true,
      admin: {
        placeholder: 'https://www.youtube.com/watch?v=...',
        description: 'Paste the full YouTube watch, live, share, or embed URL.',
      },
    },
    {
      name: 'startAt',
      type: 'date',
      label: 'Scheduled Start',
      required: true,
      index: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
          displayFormat: 'MMMM d, yyyy h:mm a',
        },
      },
    },
    {
      name: 'endAt',
      type: 'date',
      label: 'Scheduled End',
      required: true,
      index: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
          displayFormat: 'MMMM d, yyyy h:mm a',
        },
        description: 'The homepage returns to the standard Hero after this time.',
      },
    },
    {
      name: 'promotionStartsAt',
      type: 'date',
      label: 'Begin Promoting',
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
          displayFormat: 'MMMM d, yyyy h:mm a',
        },
        description: 'Optional. Show the upcoming livestream before its scheduled start.',
      },
    },
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
      label: 'Custom Thumbnail',
      admin: {
        description: 'Optional. When empty, the standard YouTube thumbnail is used.',
      },
    },
    {
      name: 'preLiveMessage',
      type: 'text',
      label: 'Upcoming Message',
      defaultValue: 'Join us for Sunday Mass',
    },
    {
      name: 'liveMessage',
      type: 'text',
      label: 'Live Message',
      defaultValue: 'Sunday Mass is live now',
    },
    {
      name: 'buttonLabel',
      type: 'text',
      defaultValue: 'Watch on YouTube',
    },
  ],

  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (
          data?.startAt &&
          data?.endAt &&
          new Date(data.endAt).getTime() <= new Date(data.startAt).getTime()
        ) {
          throw new Error('Scheduled End must be later than Scheduled Start.')
        }

        return data
      },
    ],
  },
}
