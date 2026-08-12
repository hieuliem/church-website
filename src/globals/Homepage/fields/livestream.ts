import type { Field } from 'payload'

export const livestreamField: Field = {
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
}
