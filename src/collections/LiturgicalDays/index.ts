import type { CollectionConfig } from 'payload'

import {
  canEditCalendar,
  canManageCalendar,
  canManageCalendarOrPublished,
  hideUnless,
} from '@/access/roles'

import {
  revalidateLiturgicalDay,
  revalidateLiturgicalDayDelete,
} from './hooks/revalidateLiturgicalDay'
import { generateLiturgicalCycleEndpoint } from './endpoints/generateCycle'
import { syncKPVReadingsEndpoint } from './endpoints/syncKPVReadings'

export const LiturgicalDays: CollectionConfig<'liturgical-days'> = {
  slug: 'liturgical-days',

  labels: {
    singular: 'Liturgical Day',
    plural: 'Liturgical Days',
  },

  admin: {
    hidden: ({ user }) =>
      hideUnless(user, ['administrator', 'calendar-manager', 'calendar-contributor']),
    group: 'Liturgy & Calendar',
    useAsTitle: 'titleVietnamese',
    defaultColumns: ['titleVietnamese', 'date', 'season', 'rank', 'color', '_status'],
    description:
      'Prepare Sundays, solemnities, and significant celebrations using authoritative Vietnamese source links.',
    components: {
      beforeList: [
        '/admin/liturgical-cycle/LiturgicalCycleGenerator#LiturgicalCycleGenerator',
        '/admin/liturgical-cycle/KPVReadingsSync#KPVReadingsSync',
      ],
    },
  },

  access: {
    create: canEditCalendar,
    delete: canManageCalendar,
    read: canManageCalendarOrPublished,
    update: canEditCalendar,
  },

  defaultSort: 'date',

  fields: [
    {
      name: 'date',
      type: 'date',
      required: true,
      unique: true,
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
      name: 'liturgicalCalendarKey',
      type: 'text',
      label: 'Liturgical Calendar Key',
      index: true,
      admin: {
        description:
          'Stable Roman-calendar identity used by the three-year renewal tool. Generated records fill this automatically.',
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'titleVietnamese',
      type: 'text',
      label: 'Vietnamese Celebration Title',
      required: true,
    },
    {
      name: 'titleEnglish',
      type: 'text',
      label: 'English Celebration Title',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'season',
          type: 'select',
          required: true,
          options: [
            { label: 'Advent', value: 'advent' },
            { label: 'Christmas', value: 'christmas' },
            { label: 'Ordinary Time', value: 'ordinary-time' },
            { label: 'Lent', value: 'lent' },
            { label: 'Holy Week', value: 'holy-week' },
            { label: 'Easter', value: 'easter' },
          ],
        },
        {
          name: 'rank',
          type: 'select',
          required: true,
          defaultValue: 'sunday',
          options: [
            { label: 'Sunday', value: 'sunday' },
            { label: 'Solemnity', value: 'solemnity' },
            { label: 'Feast', value: 'feast' },
            { label: 'Memorial', value: 'memorial' },
            { label: 'Optional Memorial', value: 'optional-memorial' },
            { label: 'Weekday', value: 'weekday' },
          ],
        },
        {
          name: 'color',
          type: 'select',
          required: true,
          defaultValue: 'green',
          options: [
            { label: 'Green', value: 'green' },
            { label: 'White', value: 'white' },
            { label: 'Red', value: 'red' },
            { label: 'Violet', value: 'violet' },
            { label: 'Rose', value: 'rose' },
            { label: 'Gold', value: 'gold' },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'sundayCycle',
          type: 'select',
          label: 'Sunday Cycle',
          options: [
            { label: 'Year A', value: 'a' },
            { label: 'Year B', value: 'b' },
            { label: 'Year C', value: 'c' },
          ],
        },
        {
          name: 'weekdayCycle',
          type: 'select',
          label: 'Weekday Cycle',
          options: [
            { label: 'Year I', value: 'i' },
            { label: 'Year II', value: 'ii' },
          ],
        },
      ],
    },
    {
      name: 'readingsURL',
      type: 'text',
      label: 'Vietnamese Readings URL',
      defaultValue: 'https://ktcgkpv.org/readings/mass-reading',
      required: true,
      admin: {
        description: 'Authoritative Vietnamese readings from Kinh Thánh Công Giáo.',
      },
    },
    {
      name: 'suggestedSongsURL',
      type: 'text',
      label: 'Suggested Liturgical Songs URL',
      admin: {
        description: 'The matching Bài hát phụng vụ resource from TGP Sài Gòn, when available.',
        placeholder: 'https://tgpsaigon.net/...',
      },
    },
    {
      name: 'parishSongSetPDFURL',
      type: 'text',
      label: 'Our Parish Song Set PDF (Google Drive)',
      admin: {
        description:
          'Optional Google Drive link to the complete PDF prepared for this Sunday or celebration.',
        placeholder: 'https://drive.google.com/file/d/.../view',
      },
    },
    {
      name: 'parishSongSet',
      type: 'array',
      label: 'Our Parish Song Set (5 Songs)',
      maxRows: 5,
      admin: {
        description:
          'Enter the five songs the parish will use, in liturgical order. This is distinct from the external suggested-song resource.',
        initCollapsed: false,
      },
      fields: [
        {
          name: 'moment',
          type: 'select',
          label: 'Liturgical Moment',
          required: true,
          options: [
            { label: 'Nhập lễ · Entrance', value: 'entrance' },
            { label: 'Đáp ca · Responsorial Psalm', value: 'responsorial-psalm' },
            { label: 'Dâng lễ · Offertory', value: 'offertory' },
            { label: 'Hiệp lễ · Communion', value: 'communion' },
            { label: 'Kết lễ · Recessional', value: 'recessional' },
          ],
        },
        {
          name: 'title',
          type: 'text',
          label: 'Song Title',
          required: true,
          admin: {
            placeholder: 'Enter the title used by the parish',
          },
        },
        {
          name: 'score',
          type: 'upload',
          relationTo: 'media',
          label: 'Song PDF',
          filterOptions: {
            mimeType: { equals: 'application/pdf' },
          },
          admin: {
            description: 'Optional PDF score for this song. It will be linked publicly beside the song title.',
          },
        },
      ],
    },
    {
      name: 'preparationNotes',
      type: 'textarea',
      label: 'Approved Preparation Note',
      admin: {
        description: 'Optional public note for lectors, musicians, and liturgy coordinators.',
        rows: 4,
      },
    },
  ],

  endpoints: [generateLiturgicalCycleEndpoint, syncKPVReadingsEndpoint],

  hooks: {
    afterChange: [revalidateLiturgicalDay],
    afterDelete: [revalidateLiturgicalDayDelete],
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
