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
