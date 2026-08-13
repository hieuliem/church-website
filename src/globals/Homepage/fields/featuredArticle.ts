import type { Field } from 'payload'

export const featuredArticleField: Field = {
  name: 'featuredArticle',
  type: 'group',
  label: 'Featured Parish Article',
  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      label: 'Show Featured Article',
      defaultValue: true,
    },
    {
      name: 'eyebrow',
      type: 'text',
      label: 'Eyebrow',
      defaultValue: 'Featured for Parishioners',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
      },
    },
    {
      name: 'heading',
      type: 'text',
      label: 'Section Heading',
      defaultValue: 'Faith, Community and Parish Life',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
      },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Section Description',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
        rows: 3,
      },
    },
    {
      name: 'article',
      type: 'relationship',
      relationTo: 'posts',
      label: 'Featured Article',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
        description: 'Choose a published post to feature on the homepage.',
      },
      filterOptions: {
        _status: {
          equals: 'published',
        },
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Featured Image Override',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
        description:
          'Optional. Choose a different homepage image, or leave blank to use the selected article’s Hero Image or SEO Image.',
      },
    },
    {
      name: 'customSummary',
      type: 'textarea',
      label: 'Homepage Summary Override',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
        description: 'Optional. Leave blank to use the selected article SEO description.',
        rows: 4,
      },
    },
    {
      name: 'buttonLabel',
      type: 'text',
      label: 'Button Label',
      defaultValue: 'Read Full Article',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
      },
    },
    {
      name: 'pullQuote',
      type: 'textarea',
      label: 'Editorial Pull Quote',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
        description:
          'Optional short quotation displayed as the visual centerpiece of the featured article.',
        rows: 3,
      },
    },
  ],
}
