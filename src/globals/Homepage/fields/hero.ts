import type { Field } from 'payload'

export const heroField: Field = {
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
      defaultValue: 'A community of faith, worship, service, and fellowship in Richmond, Virginia.',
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
}
