import type { CollectionConfig } from 'payload'

import { canEditCalendar, canManageCalendar, canManageCalendarOrPublished } from '@/access/roles'

export const Hymns: CollectionConfig<'hymns'> = {
  slug: 'hymns',
  labels: {
    singular: 'Hymn',
    plural: 'Hymns',
  },

  admin: {
    group: 'Liturgy & Calendar',
    useAsTitle: 'title',
    defaultColumns: ['title', 'moment', 'suggestedSeason', '_status'],
    description:
      'Thánh Ca songs (hymns) used in the Mass. Each record houses the song PDF score and, when available, an MP3 recording link.',
  },

  access: {
    create: canEditCalendar,
    delete: canManageCalendar,
    read: canManageCalendarOrPublished,
    update: canEditCalendar,
  },

  defaultSort: 'title',

  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Song Title',
      required: true,
      admin: {
        placeholder: 'Enter the title of the Thánh Ca',
      },
    },
    {
      name: 'firstBriefVerse',
      type: 'text',
      label: 'First Brief Verse',
      required: true,
      admin: {
        description:
          'The first line of the first verse, kept as a brief short sentence. Often a refrain or introductory line.',
        placeholder: 'Enter the brief first line of the first verse',
      },
    },
    {
      name: 'moment',
      type: 'relationship',
      relationTo: 'mass-moments',
      label: 'Mass Moment',
      required: true,
      admin: {
        description:
          'Choose an existing Mass Moment, or use “Add new” to create another choice. Edit the full list under Liturgy & Calendar → Mass Moments.',
        sortOptions: 'sortOrder',
      },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'hymn-authors',
      hasMany: true,
      label: 'Author',
      admin: {
        allowCreate: true,
        description:
          'Choose an existing author, or use “Add new” to create another choice. Edit the full list under Liturgy & Calendar → Hymn Authors.',
        sortOptions: 'sortOrder',
      },
    },
    {
      name: 'suggestedSeason',
      type: 'relationship',
      relationTo: 'liturgical-seasons',
      label: 'Suggested Liturgical Seasons',
      required: true,
      hasMany: true,
      admin: {
        description:
          'Choose one or more seasons. Edit the full list under Liturgy & Calendar → Liturgical Seasons.',
        sortOptions: 'sortOrder',
      },
    },
    {
      name: 'pdf',
      type: 'upload',
      relationTo: 'media',
      label: 'Song PDF',
      filterOptions: {
        mimeType: {
          equals: 'application/pdf',
        },
      },
      admin: {
        description:
          'Optional PDF score for this Thánh Ca. It will be linked publicly beside the song title.',
      },
    },
    {
      name: 'mp3URL',
      type: 'text',
      label: 'Song MP3 Link',
      admin: {
        description:
          'Optional link to an MP3 recording. It will appear beside the song title, before the PDF link.',
        placeholder: 'https://example.com/song.mp3',
      },
    },
  ],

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
