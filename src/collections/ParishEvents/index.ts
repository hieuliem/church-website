import type { CollectionConfig } from 'payload'

import {
  canCreateManagedEvents,
  canManageGroupEvents,
  canReadManagedEvents,
  getManagedCalendarGroup,
  hideUnless,
} from '@/access/roles'
import { CALENDAR_GROUP_OPTIONS } from '@/features/calendar/calendarGroups'

import { revalidateParishEvent, revalidateParishEventDelete } from './hooks/revalidateParishEvent'

export const ParishEvents: CollectionConfig<'parish-events'> = {
  slug: 'parish-events',

  labels: {
    singular: 'Parish Event',
    plural: 'Parish Events',
  },

  admin: {
    hidden: ({ user }) =>
      hideUnless(user, ['administrator', 'calendar-manager', 'calendar-contributor', 'group-manager']),
    group: 'Liturgy & Calendar',
    useAsTitle: 'title',
    defaultColumns: ['title', 'startAt', 'calendarGroups', 'category', 'location', '_status'],
    description: 'Publish the gatherings, formation, service, and ministry life of the parish.',
  },

  access: {
    create: canCreateManagedEvents,
    delete: canManageGroupEvents,
    read: canReadManagedEvents,
    update: canManageGroupEvents,
  },

  defaultSort: 'startAt',

  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'summary',
      type: 'textarea',
      admin: {
        rows: 4,
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startAt',
          type: 'date',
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
          admin: {
            date: {
              pickerAppearance: 'dayAndTime',
              displayFormat: 'MMMM d, yyyy h:mm a',
            },
          },
        },
      ],
    },
    {
      name: 'allDay',
      type: 'checkbox',
      label: 'All-day Event',
      defaultValue: false,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          type: 'select',
          required: true,
          defaultValue: 'community',
          options: [
            { label: 'Worship & Prayer', value: 'worship' },
            { label: 'Faith Formation', value: 'formation' },
            { label: 'Ministry Gathering', value: 'ministry' },
            { label: 'Community Life', value: 'community' },
            { label: 'Service & Outreach', value: 'service' },
          ],
        },
        {
          name: 'ministryName',
          type: 'text',
          label: 'Related Ministry',
        },
      ],
    },
    {
      name: 'calendarGroups',
      type: 'select',
      hasMany: true,
      defaultValue: ['parish'],
      label: 'Shared Calendars',
      options: [...CALENDAR_GROUP_OPTIONS],
      admin: {
        description:
          'Choose every calendar where this event should appear. One event may be shared by several ministries.',
      },
    },
    {
      name: 'location',
      type: 'text',
    },
    {
      name: 'relatedLiturgicalDay',
      type: 'relationship',
      relationTo: 'liturgical-days',
      label: 'Related Liturgical Day',
    },
    {
      name: 'registrationURL',
      type: 'text',
      label: 'Registration or Information URL',
    },
    {
      name: 'contactEmail',
      type: 'email',
      label: 'Contact Email',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
  ],

  hooks: {
    beforeValidate: [
      ({ data, originalDoc, req }) => {
        const managedGroup = getManagedCalendarGroup(req.user)
        if (managedGroup) {
          const groups = data?.calendarGroups ?? originalDoc?.calendarGroups ?? []
          if (groups.length !== 1 || groups[0] !== managedGroup) {
            throw new Error('Group Managers may only publish events to their own ministry calendar.')
          }
        }
        if (
          data?.startAt &&
          data?.endAt &&
          new Date(data.endAt).getTime() <= new Date(data.startAt).getTime()
        ) {
          throw new Error('Event End must be later than Event Start.')
        }

        return data
      },
    ],
    afterChange: [revalidateParishEvent],
    afterDelete: [revalidateParishEventDelete],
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
