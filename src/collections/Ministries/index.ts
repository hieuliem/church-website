import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'

import {
  canReadManagedMinistries,
  canUpdateManagedMinistries,
  hasRole,
  hideUnless,
} from '@/access/roles'
import { CALENDAR_GROUP_OPTIONS } from '@/features/calendar/calendarGroups'

import { normalizeSubdomainName, validateSubdomainName } from './subdomainName'

import { revalidateDelete, revalidateMinistry } from './hooks/revalidateMinistry'

export const Ministries: CollectionConfig<'ministries'> = {
  slug: 'ministries',
  labels: { singular: 'Ministry', plural: 'Ministries' },
  admin: {
    group: 'Content',
    hidden: ({ user }) => hideUnless(user, ['administrator', 'editor', 'group-manager']),
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'subdomainName', 'calendarGroup', '_status'],
    description: 'Shared identity, contact, calendar, and gallery settings for ministry pages.',
  },
  access: {
    create: ({ req }) => hasRole(req.user, ['administrator', 'editor']),
    delete: ({ req }) => hasRole(req.user, ['administrator', 'editor']),
    read: canReadManagedMinistries,
    update: canUpdateManagedMinistries,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    {
      name: 'subdomainName',
      label: 'Subdomain name',
      type: 'text',
      unique: true,
      admin: {
        position: 'sidebar',
        description:
          'Enter only the name, e.g. avemaria for avemaria.chungnhan.org. Publish to activate. Leave blank to use the page slug.',
      },
      hooks: { beforeValidate: [({ value }) => normalizeSubdomainName(value)] },
      validate: validateSubdomainName,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Identity',
          fields: [
            { name: 'heroImage', type: 'upload', relationTo: 'media' },
            { name: 'patronName', type: 'text', label: 'Patron or namesake' },
            { name: 'introduction', type: 'textarea', required: true, admin: { rows: 4 } },
            { name: 'mission', type: 'textarea', label: 'About / mission', admin: { rows: 6 } },
          ],
        },
        {
          label: 'Participation',
          fields: [
            {
              name: 'leaders',
              type: 'array',
              fields: [
                { name: 'name', type: 'text', required: true },
                { name: 'role', type: 'text' },
              ],
            },
            { name: 'contactEmail', type: 'email' },
            { name: 'contactPhone', type: 'text' },
            { name: 'rehearsalDetails', type: 'textarea', admin: { rows: 4 } },
            { name: 'joinHeading', type: 'text', defaultValue: 'Join or participate' },
            { name: 'joinBody', type: 'textarea', admin: { rows: 4 } },
          ],
        },
        {
          label: 'Content',
          fields: [
            {
              name: 'sectionLabels',
              type: 'group',
              label: 'Section headings',
              admin: {
                description: 'Customize the headings shown on this ministry page.',
              },
              fields: [
                { name: 'aboutEyebrow', type: 'text', defaultValue: 'About & Mission' },
                { name: 'aboutHeading', type: 'text', defaultValue: 'Our life together' },
                { name: 'scheduleHeading', type: 'text', defaultValue: 'Schedule & rehearsal' },
                { name: 'calendarEyebrow', type: 'text', defaultValue: 'Upcoming Events' },
                { name: 'calendarHeading', type: 'text', defaultValue: 'Group calendar' },
                { name: 'postsEyebrow', type: 'text', defaultValue: 'Latest Stories' },
                {
                  name: 'postsHeading',
                  type: 'text',
                  admin: { description: 'Leave blank to use “From [ministry name]”.' },
                },
                { name: 'galleryEyebrow', type: 'text', defaultValue: 'Celebrations' },
                { name: 'galleryHeading', type: 'text', defaultValue: 'Event galleries' },
                { name: 'contactEyebrow', type: 'text', defaultValue: 'Contact & Leadership' },
                { name: 'contactHeading', type: 'text', defaultValue: 'Connect with us' },
                { name: 'participationEyebrow', type: 'text', defaultValue: 'Participate' },
                { name: 'contactButtonLabel', type: 'text', defaultValue: 'Contact the ministry' },
              ],
            },
            {
              name: 'calendarGroup',
              type: 'select',
              required: true,
              options: [...CALENDAR_GROUP_OPTIONS],
              admin: { description: 'Events in this shared parish calendar appear on the page.' },
              access: {
                update: ({ req }) => hasRole(req.user, ['administrator', 'editor']),
              },
            },
            {
              name: 'galleryImages',
              type: 'relationship',
              relationTo: 'media',
              hasMany: true,
              admin: {
                description: 'Choose event and celebration photos from the shared Media library.',
              },
            },
            {
              name: 'display',
              type: 'group',
              fields: [
                { name: 'showCalendar', type: 'checkbox', defaultValue: true },
                { name: 'showPosts', type: 'checkbox', defaultValue: true },
                { name: 'showGalleries', type: 'checkbox', defaultValue: true },
              ],
            },
          ],
        },
      ],
    },
  ],
  hooks: { afterChange: [revalidateMinistry], afterDelete: [revalidateDelete] },
  versions: { drafts: { autosave: { interval: 2000 }, schedulePublish: true }, maxPerDoc: 20 },
}
