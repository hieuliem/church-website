import type { Field } from 'payload'

export const pastorWelcomeField: Field = {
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
}
