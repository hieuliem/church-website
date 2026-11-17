import type { CollectionConfig } from 'payload'

import {
  canCreateCalendarHymnSets,
  canManageCalendarHymnSets,
  canReadCalendarHymnSets,
  getManagedHymnCalendarGroup,
  hasRole,
  hideUnless,
} from '@/access/roles'
import { CALENDAR_GROUP_OPTIONS } from '@/features/calendar/calendarGroups'
import { mergeSongbookEndpoint } from './mergeSongbook'

export function resolveCalendarHymnSetGroup(
  requestedGroup: string | null | undefined,
  user: Parameters<typeof getManagedHymnCalendarGroup>[0],
): string | null {
  const managedGroup = getManagedHymnCalendarGroup(user)

  if (hasRole(user, ['hymns-manager']) && !managedGroup) {
    throw new Error('Assign a calendar group to this Hymns Manager before saving song sets.')
  }

  const calendarGroup = requestedGroup ?? managedGroup

  if (managedGroup && calendarGroup !== managedGroup) {
    throw new Error('Hymns Managers may only manage song sets for their assigned calendar.')
  }

  return calendarGroup ?? null
}

function getRelationshipID(value: unknown): number | string | null {
  if (typeof value === 'number' || typeof value === 'string') return value
  if (!value || typeof value !== 'object' || !('id' in value)) return null

  const id = value.id
  return typeof id === 'number' || typeof id === 'string' ? id : null
}

export const CalendarHymnSets: CollectionConfig<'calendar-hymn-sets'> = {
  slug: 'calendar-hymn-sets',
  labels: {
    singular: 'Calendar Hymn Set',
    plural: 'Calendar Hymn Sets',
  },
  admin: {
    group: 'Liturgy & Calendar',
    hidden: ({ user }) => hideUnless(user, ['administrator', 'calendar-manager', 'hymns-manager']),
    useAsTitle: 'calendarDayKey',
    defaultColumns: ['calendarGroup', 'liturgicalDay', '_status'],
    description:
      'Manage choir- and group-specific hymn selections for shared liturgical celebrations.',
  },
  access: {
    create: canCreateCalendarHymnSets,
    delete: canManageCalendarHymnSets,
    read: canReadCalendarHymnSets,
    update: canManageCalendarHymnSets,
  },
  endpoints: [mergeSongbookEndpoint],
  defaultSort: 'calendarDayKey',
  fields: [
    {
      name: 'liturgicalDay',
      type: 'relationship',
      relationTo: 'liturgical-days',
      required: true,
      admin: {
        description: 'The shared liturgical celebration this group song set belongs to.',
      },
    },
    {
      name: 'calendarGroup',
      type: 'select',
      required: true,
      index: true,
      options: [...CALENDAR_GROUP_OPTIONS],
      admin: {
        description:
          'This song set appears only on the selected group calendar. Hymns Managers can edit only their assigned group.',
      },
    },
    {
      name: 'calendarDayKey',
      type: 'text',
      unique: true,
      admin: {
        hidden: true,
        readOnly: true,
      },
    },
    {
      name: 'songbookFilename',
      type: 'text',
      label: 'Songbook PDF Filename',
      admin: {
        description: 'Optional merged PDF filename. Re-merging replaces the generated Media file.',
        placeholder: 'seraphim-songbook.pdf',
      },
    },
    {
      name: 'googleDriveFolder',
      type: 'text',
      admin: {
        hidden: true,
      },
    },
    {
      name: 'songbookPDFURL',
      type: 'text',
      label: 'Group Songbook PDF',
      admin: {
        description:
          'Public link to the current group songbook. This is updated after each successful merge.',
        placeholder: 'https://example.com/media/songbook.pdf',
      },
    },
    {
      name: 'songbookPDFActions',
      type: 'ui',
      admin: {
        components: {
          Field: '/admin/calendar-hymn-sets/MergeGroupSongbook#MergeGroupSongbook',
        },
      },
    },
    {
      name: 'songSet',
      type: 'array',
      label: 'Group Song Set',
      fields: [
        {
          name: 'moment',
          type: 'relationship',
          relationTo: 'mass-moments',
          label: 'Liturgical Moment',
          required: true,
          admin: {
            allowCreate: true,
            sortOptions: 'sortOrder',
          },
        },
        {
          name: 'hymn',
          type: 'relationship',
          relationTo: 'hymns',
          label: 'Thánh Ca (Hymn)',
          required: true,
          admin: {
            allowCreate: true,
          },
          filterOptions: ({ siblingData }) => {
            const moment =
              siblingData && typeof siblingData === 'object' && 'moment' in siblingData
                ? siblingData.moment
                : null
            const momentID = getRelationshipID(moment)

            return momentID !== null ? { moment: { equals: momentID } } : false
          },
        },
      ],
      admin: {
        description: 'Choose songs for this group in the order they will be used.',
        initCollapsed: false,
      },
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data, originalDoc, req }) => {
        if (!data) return data

        const calendarGroup = data.calendarGroup ?? originalDoc?.calendarGroup
        const liturgicalDay = data.liturgicalDay ?? originalDoc?.liturgicalDay
        const liturgicalDayID = getRelationshipID(liturgicalDay)
        const resolvedCalendarGroup = resolveCalendarHymnSetGroup(calendarGroup, req.user)

        return {
          ...data,
          calendarDayKey:
            resolvedCalendarGroup && liturgicalDayID !== null
              ? `${resolvedCalendarGroup}:${liturgicalDayID}`
              : data.calendarDayKey,
          calendarGroup: resolvedCalendarGroup ?? undefined,
        }
      },
    ],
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
