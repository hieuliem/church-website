import type { Field } from 'payload'

export const parishInformation: Field = {
  name: 'parishInformation',
  type: 'group',
  label: 'Parish Information',
  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      label: 'Show Parish Information',
      defaultValue: true,
    },
    {
      name: 'eyebrow',
      type: 'text',
      label: 'Eyebrow',
      defaultValue: 'Parish Information',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
      },
    },
    {
      name: 'heading',
      type: 'text',
      label: 'Heading',
      defaultValue: 'Worship, Bulletin & Parish News',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
      },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Description',
      defaultValue:
        'Find our weekly Mass schedule, download the latest bulletin, and stay informed about parish announcements.',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
        rows: 3,
      },
    },

    {
      name: 'massSchedule',
      type: 'group',
      label: 'Mass Schedule',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
      },
      fields: [
        {
          name: 'heading',
          type: 'text',
          defaultValue: 'Mass Schedule / Giờ Lễ',
        },
        {
          name: 'note',
          type: 'textarea',
          label: 'Schedule Note',
          admin: {
            rows: 2,
          },
        },
        {
          name: 'entries',
          type: 'array',
          label: 'Mass Times',
          minRows: 1,
          labels: {
            singular: 'Mass Time',
            plural: 'Mass Times',
          },
          fields: [
            {
              name: 'day',
              type: 'text',
              label: 'Day',
              required: true,
              admin: {
                placeholder: 'Sunday / Chúa Nhật',
              },
            },
            {
              name: 'times',
              type: 'array',
              label: 'Times',
              minRows: 1,
              labels: {
                singular: 'Time',
                plural: 'Times',
              },
              fields: [
                {
                  name: 'time',
                  type: 'text',
                  required: true,
                  admin: {
                    placeholder: '8:00 AM',
                  },
                },
                {
                  name: 'language',
                  type: 'text',
                  label: 'Language or Note',
                  admin: {
                    placeholder: 'Vietnamese',
                  },
                },
              ],
            },
          ],
        },
      ],
    },

    {
      name: 'bulletin',
      type: 'group',
      label: 'Weekly Bulletin',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
      },
      fields: [
        {
          name: 'heading',
          type: 'text',
          defaultValue: 'Weekly Bulletin',
        },
        {
          name: 'title',
          type: 'text',
          label: 'Bulletin Title',
          defaultValue: 'Latest Parish Bulletin',
        },
        {
          name: 'issueDate',
          type: 'date',
          label: 'Issue Date',
          admin: {
            date: {
              pickerAppearance: 'dayOnly',
              displayFormat: 'MMMM d, yyyy',
            },
          },
        },
        {
          name: 'summary',
          type: 'textarea',
          label: 'Summary',
          admin: {
            rows: 4,
          },
        },
        {
          name: 'file',
          type: 'upload',
          relationTo: 'media',
          label: 'Bulletin PDF',
          filterOptions: {
            mimeType: {
              equals: 'application/pdf',
            },
          },
        },
        {
          name: 'buttonLabel',
          type: 'text',
          label: 'Download Button Label',
          defaultValue: 'View Bulletin',
        },
        {
          name: 'archiveURL',
          type: 'text',
          label: 'Bulletin Archive URL',
          defaultValue: '/bulletins',
        },
        {
          name: 'archiveLabel',
          type: 'text',
          label: 'Bulletins Page Button Label',
          defaultValue: 'View Bulletins',
        },
      ],
    },

    {
      name: 'quickNews',
      type: 'group',
      label: 'Quick News',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
      },
      fields: [
        {
          name: 'heading',
          type: 'text',
          defaultValue: 'Quick News',
        },
        {
          name: 'items',
          type: 'array',
          label: 'Announcements',
          maxRows: 6,
          labels: {
            singular: 'Announcement',
            plural: 'Announcements',
          },
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
            },
            {
              name: 'date',
              type: 'date',
              admin: {
                date: {
                  pickerAppearance: 'dayOnly',
                  displayFormat: 'MMMM d, yyyy',
                },
              },
            },
            {
              name: 'summary',
              type: 'textarea',
              admin: {
                rows: 3,
              },
            },
            {
              name: 'link',
              type: 'group',
              label: 'Link',
              fields: [
                {
                  name: 'label',
                  type: 'text',
                  defaultValue: 'Learn More',
                },
                {
                  name: 'url',
                  type: 'text',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
