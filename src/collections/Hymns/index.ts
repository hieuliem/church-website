import type { CollectionConfig, TextFieldSingleValidation } from 'payload'

import { canEditCalendar, canManageCalendar, canManageCalendarOrPublished } from '@/access/roles'
import { normalizeHymnAlias, validateHymnAlias } from '@/features/calendar/lib/hymnAudio'
import { importDriveMP3Endpoint } from './importDriveMP3'

const validateAliasField = ((value) => validateHymnAlias(value)) as TextFieldSingleValidation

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

  endpoints: [importDriveMP3Endpoint],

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
      name: 'alias',
      type: 'text',
      label: 'URL Alias (Optional)',
      unique: true,
      index: true,
      validate: validateAliasField,
      hooks: {
        beforeValidate: [
          ({ value }) => (typeof value === 'string' ? (normalizeHymnAlias(value) ?? undefined) : value),
        ],
      },
      admin: {
        description:
          'Optional friendly URL for the Practice page (e.g. "me-thien-chua" → /hymns/me-thien-chua). Leave blank to fall back to /hymns/[id].',
        placeholder: 'me-thien-chua',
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
      name: 'mp3',
      type: 'upload',
      relationTo: 'media',
      label: 'Song MP3 File',
      filterOptions: {
        mimeType: {
          in: ['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/ogg', 'audio/wav'],
        },
      },
      admin: {
        description:
          'Recommended. Upload the MP3 recording to Media for reliable inline playback in all browsers (including Safari and mobile).',
      },
    },
    {
      name: 'mp3URL',
      type: 'text',
      label: 'Song Audio / YouTube Link',
      admin: {
        description:
          'Optional fallback external audio URL, YouTube link (plays in an embedded player), or Google Drive link (use Import MP3 from Google Drive below to store it in Media).',
        placeholder: 'https://youtu.be/... or https://drive.google.com/file/d/.../view',
      },
    },
    {
      name: 'importDriveMP3Actions',
      type: 'ui',
      admin: {
        components: {
          Field: '/admin/hymns/ImportDriveMP3#ImportDriveMP3',
        },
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
