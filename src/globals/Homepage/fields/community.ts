import type { Field } from 'payload'

const enabledCondition = (_: unknown, siblingData: { enabled?: boolean }) =>
  siblingData?.enabled !== false

export const communityField: Field = {
  name: 'community',
  type: 'group',
  label: 'Community in Action',
  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      label: 'Show Community Section',
      defaultValue: true,
    },
    {
      name: 'truth',
      type: 'textarea',
      label: 'Community Truth',
      defaultValue: 'The Church is not built by walls, but by the people who gather within them.',
      admin: {
        condition: enabledCondition,
        rows: 3,
      },
    },
    {
      name: 'truthCaption',
      type: 'textarea',
      label: 'Community Truth Caption',
      defaultValue:
        'Every prayer offered, every song lifted, every child guided, and every hand extended in service helps our parish become the living Body of Christ.',
      admin: {
        condition: enabledCondition,
        rows: 3,
      },
    },
    {
      name: 'featuredStory',
      type: 'group',
      label: 'Featured Community Story',
      admin: {
        condition: enabledCondition,
      },
      fields: [
        {
          name: 'eyebrow',
          type: 'text',
          label: 'Eyebrow',
          defaultValue: 'Life Together',
        },
        {
          name: 'title',
          type: 'text',
          label: 'Title',
          defaultValue: 'Every Sunday, we become the Church together.',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Description',
          defaultValue:
            'A choir member lifts a song. A catechist guides a child. A volunteer prepares a meal. A family welcomes someone new. These quiet acts of faith make parish life possible—and every person has a gift to share.',
          required: true,
          admin: {
            rows: 5,
          },
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Image',
        },
        {
          name: 'href',
          type: 'text',
          label: 'Link',
          defaultValue: '/ministries',
          required: true,
        },
        {
          name: 'ctaLabel',
          type: 'text',
          label: 'CTA Label',
          defaultValue: 'Discover Our Community',
          required: true,
        },
      ],
    },
    {
      name: 'ministries',
      type: 'array',
      label: 'Ministry Invitations',
      minRows: 0,
      maxRows: 3,
      admin: {
        condition: enabledCondition,
        description:
          'Add up to three invitation cards. The homepage intentionally displays no more than three.',
      },
      fields: [
        {
          name: 'key',
          type: 'text',
          label: 'Identifier',
          required: true,
          admin: {
            description: 'Stable identifier such as music, faith-formation, or service.',
          },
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
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Image',
        },
        {
          name: 'href',
          type: 'text',
          label: 'Link',
          required: true,
        },
        {
          name: 'ctaLabel',
          type: 'text',
          label: 'CTA Label',
          required: true,
        },
      ],
    },
    {
      name: 'closing',
      type: 'group',
      label: 'Closing Invitation',
      admin: {
        condition: enabledCondition,
      },
      fields: [
        {
          name: 'heading',
          type: 'text',
          label: 'Heading',
          defaultValue: 'There is a place waiting for you.',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Description',
          defaultValue:
            'Whether you are ready to pray, sing, teach, serve, or simply meet new friends, your presence can strengthen our parish family.',
          required: true,
          admin: {
            rows: 4,
          },
        },
        {
          name: 'href',
          type: 'text',
          label: 'Link',
          defaultValue: '/ministries',
          required: true,
        },
        {
          name: 'ctaLabel',
          type: 'text',
          label: 'CTA Label',
          defaultValue: 'Find Your Place',
          required: true,
        },
      ],
    },
  ],
}
