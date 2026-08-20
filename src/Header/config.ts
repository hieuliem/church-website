import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidateHeader } from './hooks/revalidateHeader'
import { canManageSiteContent, hideUnless } from '@/access/roles'

export const Header: GlobalConfig = {
  slug: 'header',

  label: 'Top Navigation',

  access: {
    read: () => true,
    update: canManageSiteContent,
  },

  admin: {
    hidden: ({ user }) => hideUnless(user, ['administrator', 'editor']),
    group: 'Church Website',
    description:
      'Manage the primary navigation. When empty, the established site journey is used automatically.',
  },

  fields: [
    {
      name: 'navItems',
      type: 'array',
      label: 'Navigation Links',
      defaultValue: [
        { link: { type: 'custom', label: 'Reflections', url: '/posts' } },
        { link: { type: 'custom', label: 'Bulletins', url: '/bulletins' } },
        { link: { type: 'custom', label: 'Livestream', url: '/livestream' } },
        { link: { type: 'custom', label: 'Ministries', url: '/ministries' } },
        { link: { type: 'custom', label: 'Our Pastor', url: '/about/pastor' } },
        { link: { type: 'custom', label: 'Contact', url: '/contact' } },
      ],
      fields: [
        link({
          appearances: false,
        }),
      ],
      maxRows: 6,
      admin: {
        description: 'Add up to six quiet, clear destinations to the site header.',
        initCollapsed: false,
        components: {
          RowLabel: '@/Header/RowLabel#RowLabel',
        },
      },
    },
  ],
  hooks: {
    afterChange: [revalidateHeader],
  },
}
