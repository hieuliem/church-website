import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'

import { revalidateFooter } from './hooks/revalidateFooter'
import { canManageSiteContent, hideUnless } from '@/access/roles'

const enabledCondition = (_: unknown, siblingData: { enabled?: boolean }) =>
  siblingData?.enabled !== false

export const Footer: GlobalConfig = {
  slug: 'footer',

  label: 'Footer',

  access: {
    read: () => true,
    update: canManageSiteContent,
  },

  admin: {
    hidden: ({ user }) => hideUnless(user, ['administrator', 'editor']),
    group: 'Church Website',
    description: 'Manage the closing experience, navigation, blessing, and editorial signature.',
  },

  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      label: 'Show Footer',
      defaultValue: true,
    },

    {
      type: 'collapsible',
      label: 'Parish Welcome',
      admin: {
        condition: enabledCondition,
        initCollapsed: false,
      },
      fields: [
        {
          name: 'introduction',
          type: 'textarea',
          label: 'Introduction',
          defaultValue:
            'A parish family gathered in faith, formed by the Gospel, and sent to bear witness.',
          admin: {
            rows: 3,
          },
        },
      ],
    },

    {
      name: 'navigationGroups',
      type: 'array',
      label: 'Footer Navigation',
      maxRows: 3,
      admin: {
        condition: enabledCondition,
        description:
          'Create up to three small navigation groups such as Worship, Parish Life, and Visit.',
      },

      fields: [
        {
          name: 'label',
          type: 'text',
          label: 'Group Label',
          required: true,
        },

        {
          name: 'links',
          type: 'array',
          label: 'Links',
          maxRows: 6,

          fields: [
            link({
              appearances: false,
            }),
          ],
        },
      ],
    },

    {
      type: 'collapsible',
      label: 'Closing',
      admin: {
        condition: enabledCondition,
        initCollapsed: false,
      },

      fields: [
        {
          name: 'blessing',
          type: 'text',
          label: 'Closing Blessing',
          defaultValue: 'May the peace of Christ remain with you.',
        },

        {
          name: 'signature',
          type: 'textarea',
          label: 'Editorial Signature',
          defaultValue: 'Crafted with faith. Designed with purpose. Built to bear witness.',
          admin: {
            rows: 2,
          },
        },
      ],
    },

    // Keep existing footer links temporarily for backward compatibility.
    {
      name: 'navItems',
      type: 'array',
      label: 'Legacy Footer Links',
      maxRows: 6,

      admin: {
        condition: enabledCondition,
        initCollapsed: true,
        description:
          'Existing footer links. These are used as a fallback until Footer Navigation is configured.',
        components: {
          RowLabel: '@/Footer/RowLabel#RowLabel',
        },
      },

      fields: [
        link({
          appearances: false,
        }),
      ],
    },
  ],

  hooks: {
    afterChange: [revalidateFooter],
  },
}
