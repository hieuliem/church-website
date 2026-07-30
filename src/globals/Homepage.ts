import type { GlobalConfig } from 'payload'

export const Homepage: GlobalConfig = {
  slug: 'homepage',

  label: 'Homepage',

  admin: {
    group: 'Church Website',
    description: 'Manage the main homepage and hero presentation.',
  },

  access: {
    read: () => true,
  },

  fields: [
    {
      name: 'hero',
      type: 'group',
      label: 'Hero Section',
      fields: [
        {
          name: 'eyebrow',
          type: 'text',
          label: 'Eyebrow',
          defaultValue: 'Vietnamese Martyrs Church · Richmond, Virginia',
        },
        {
          name: 'heading',
          type: 'text',
          label: 'Heading',
          required: true,
          defaultValue: 'Welcome to Chứng Nhân',
        },
        {
          name: 'subheading',
          type: 'textarea',
          label: 'Subheading',
          defaultValue:
            'A community of faith, worship, service, and fellowship in Richmond, Virginia.',
        },
        {
          name: 'backgroundImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Fallback Background Image',
          admin: {
            description: 'Displayed when no Sunday livestream thumbnail is available.',
          },
        },
        {
          name: 'overlayStrength',
          type: 'number',
          label: 'Background Overlay Strength',
          defaultValue: 55,
          min: 0,
          max: 90,
          admin: {
            description: 'Percentage darkness applied over the background image.',
            step: 5,
          },
        },
        {
          name: 'primaryAction',
          type: 'group',
          label: 'Primary Button',
          fields: [
            {
              name: 'label',
              type: 'text',
              defaultValue: 'Watch Live',
            },
            {
              name: 'url',
              type: 'text',
              defaultValue: '/livestream',
            },
          ],
        },
        {
          name: 'secondaryAction',
          type: 'group',
          label: 'Secondary Button',
          fields: [
            {
              name: 'label',
              type: 'text',
              defaultValue: 'Mass Times',
            },
            {
              name: 'url',
              type: 'text',
              defaultValue: '#mass-times',
            },
          ],
        },
      ],
    },

    {
      name: 'pastorWelcome',
      type: 'group',
      label: 'Pastor Welcome',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Show Pastor Welcome',
          defaultValue: true,
        },
        {
          name: 'eyebrow',
          type: 'text',
          label: 'Eyebrow',
          defaultValue: 'A Message From Our Pastor',
          admin: {
            condition: (_, siblingData) => siblingData?.enabled !== false,
          },
        },
        {
          name: 'heading',
          type: 'text',
          label: 'Heading',
          defaultValue: 'Welcome to Our Parish Community',
          admin: {
            condition: (_, siblingData) => siblingData?.enabled !== false,
          },
        },
        {
          name: 'pastorName',
          type: 'text',
          label: 'Pastor Name',
          defaultValue: 'Antôn Đinh Minh Tiên, O.P.',
          admin: {
            condition: (_, siblingData) => siblingData?.enabled !== false,
          },
        },
        {
          name: 'pastorTitle',
          type: 'text',
          label: 'Pastor Title',
          defaultValue: 'Pastor',
          admin: {
            condition: (_, siblingData) => siblingData?.enabled !== false,
          },
        },
        {
          name: 'portrait',
          type: 'upload',
          relationTo: 'media',
          label: 'Pastor Portrait',
          admin: {
            condition: (_, siblingData) => siblingData?.enabled !== false,
            description: 'Use a vertical portrait with the pastor centered in the image.',
          },
        },
        {
          name: 'message',
          type: 'textarea',
          label: 'Welcome Message',
          defaultValue:
            'We warmly welcome you to Nhà Thờ Các Thánh Tử Đạo Việt Nam. May our parish be a place where you encounter Christ, grow in faith, and find a spiritual home.',
          admin: {
            condition: (_, siblingData) => siblingData?.enabled !== false,
            rows: 6,
          },
        },
        {
          name: 'signature',
          type: 'text',
          label: 'Signature Line',
          defaultValue: 'In Christ,',
          admin: {
            condition: (_, siblingData) => siblingData?.enabled !== false,
          },
        },
        {
          name: 'action',
          type: 'group',
          label: 'Button',
          admin: {
            condition: (_, siblingData) => siblingData?.enabled !== false,
          },
          fields: [
            {
              name: 'label',
              type: 'text',
              defaultValue: 'Meet Our Pastor',
            },
            {
              name: 'url',
              type: 'text',
              defaultValue: '/about/pastor',
            },
          ],
        },
      ],
    },

    {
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
              label: 'Archive Link Label',
              defaultValue: 'View All Bulletins',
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
    },

    {
      name: 'livestream',
      type: 'group',
      label: 'Sunday Livestream',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Enable Livestream Promotion',
          defaultValue: false,
        },
        {
          name: 'youtubeURL',
          type: 'text',
          label: 'YouTube Livestream URL',
          admin: {
            condition: (_, siblingData) => Boolean(siblingData?.enabled),
            description: 'Paste the full upcoming YouTube livestream URL.',
          },
        },
        {
          name: 'scheduledAt',
          type: 'date',
          label: 'Scheduled Start',
          admin: {
            condition: (_, siblingData) => Boolean(siblingData?.enabled),
            date: {
              pickerAppearance: 'dayAndTime',
              displayFormat: 'MMM d, yyyy h:mm a',
            },
          },
        },
        {
          name: 'title',
          type: 'text',
          label: 'Livestream Title',
          admin: {
            condition: (_, siblingData) => Boolean(siblingData?.enabled),
          },
        },
      ],
    },
  ],
}
