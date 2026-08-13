import type { Field } from 'payload'

const enabledCondition = (_: unknown, siblingData: { enabled?: boolean }) =>
  siblingData?.enabled !== false

export const visitField: Field = {
  name: 'visit',
  type: 'group',
  label: 'Plan Your Visit',

  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      label: 'Show Plan Your Visit',
      defaultValue: true,
    },

    {
      type: 'collapsible',
      label: 'Introduction',
      admin: {
        condition: enabledCondition,
        initCollapsed: false,
      },
      fields: [
        {
          name: 'eyebrow',
          type: 'text',
          label: 'Eyebrow',
          defaultValue: 'Plan Your Visit',
          required: true,
        },
        {
          name: 'heading',
          type: 'text',
          label: 'Heading',
          defaultValue: 'You are not arriving among strangers.',
          required: true,
        },
        {
          name: 'introduction',
          type: 'textarea',
          label: 'Introduction',
          defaultValue:
            'Whether this is your first Sunday or your first time returning in many years, we would be honored to welcome you. Come as you are. There is a place for you here.',
          required: true,
          admin: {
            rows: 4,
          },
        },
      ],
    },

    {
      type: 'collapsible',
      label: 'Parish Information',
      admin: {
        condition: enabledCondition,
        initCollapsed: false,
      },
      fields: [
        {
          name: 'parishName',
          type: 'text',
          label: 'Parish Name',
          defaultValue: 'Church of the Vietnamese Martyrs',
          required: true,
        },
        {
          name: 'address',
          type: 'textarea',
          label: 'Address',
          defaultValue: '12500 Patterson Avenue, Richmond, Virginia 23238',
          required: true,
          admin: {
            rows: 2,
          },
        },
        {
          name: 'directionsURL',
          type: 'text',
          label: 'Directions URL',
          defaultValue:
            'https://www.google.com/maps/search/?api=1&query=12500+Patterson+Avenue+Richmond+VA+23238',
          required: true,
        },
      ],
    },

    {
      name: 'massTimes',
      type: 'array',
      label: 'Mass Schedule',
      minRows: 0,
      admin: {
        hidden: true,
        description:
          'The Plan Your Visit schedule is managed in Parish Information → Mass Schedule.',
      },
      fields: [
        {
          name: 'day',
          type: 'text',
          label: 'Day',
          required: true,
        },
        {
          name: 'times',
          type: 'array',
          label: 'Times',
          minRows: 1,
          fields: [
            {
              name: 'time',
              type: 'text',
              label: 'Time',
              required: true,
            },
          ],
        },
      ],
    },

    {
      name: 'details',
      type: 'array',
      label: 'What to Expect',
      minRows: 0,
      maxRows: 3,
      admin: {
        condition: enabledCondition,
        description: 'Add up to three reassuring details for first-time visitors.',
      },
      fields: [
        {
          name: 'key',
          type: 'text',
          label: 'Identifier',
          required: true,
          admin: {
            description: 'Stable identifier such as arrival, families, or worship.',
          },
        },
        {
          name: 'icon',
          type: 'select',
          label: 'Icon',
          required: true,
          defaultValue: 'map',
          options: [
            {
              label: 'Church',
              value: 'church',
            },
            {
              label: 'Clock',
              value: 'clock',
            },
            {
              label: 'Map',
              value: 'map',
            },
            {
              label: 'People',
              value: 'users',
            },
          ],
        },
        {
          name: 'eyebrow',
          type: 'text',
          label: 'Eyebrow',
          required: true,
        },
        {
          name: 'title',
          type: 'text',
          label: 'Title',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Description',
          required: true,
          admin: {
            rows: 4,
          },
        },
      ],
    },

    {
      type: 'collapsible',
      label: 'Calls to Action',
      admin: {
        condition: enabledCondition,
        initCollapsed: true,
      },
      fields: [
        {
          name: 'primaryCTALabel',
          type: 'text',
          label: 'Primary CTA Label',
          defaultValue: 'Get Directions',
          required: true,
        },
        {
          name: 'primaryCTAHref',
          type: 'text',
          label: 'Primary CTA Link',
          defaultValue:
            'https://www.google.com/maps/search/?api=1&query=12500+Patterson+Avenue+Richmond+VA+23238',
          required: true,
        },
        {
          name: 'secondaryCTALabel',
          type: 'text',
          label: 'Secondary CTA Label',
          defaultValue: 'Contact the Parish',
          required: true,
        },
        {
          name: 'secondaryCTAHref',
          type: 'text',
          label: 'Secondary CTA Link',
          defaultValue: '/contact',
          required: true,
        },
      ],
    },
  ],
}
