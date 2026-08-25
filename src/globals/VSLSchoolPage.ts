import type { GlobalConfig } from 'payload'

import { canManageSchoolPage, hideUnless } from '@/access/roles'
import { revalidateVSLSchoolPage } from './VSLSchoolPage/hooks/revalidateVSLSchoolPage'

export const VSLSchoolPage: GlobalConfig = {
  slug: 'vsl-school-page',
  label: 'VSL School Page',

  admin: {
    hidden: ({ user }) => hideUnless(user, ['administrator', 'editor', 'school-manager']),
    group: 'Church Website',
    description: 'Manage page-level settings for Trường Thánh Vinh-Sơn Liêm.',
  },

  access: {
    read: () => true,
    update: canManageSchoolPage,
  },

  fields: [
    {
      type: 'collapsible',
      label: 'Registration Section',
      admin: {
        initCollapsed: false,
      },
      fields: [
        {
          name: 'registrationEnabled',
          type: 'checkbox',
          label: 'Show Registration Section',
          defaultValue: true,
          admin: {
            description:
              'Turn off to hide the complete registration section from the public VSL school page. Existing family, student, and enrollment records are not changed.',
          },
        },
      ],
    },
  ],

  hooks: {
    afterChange: [revalidateVSLSchoolPage],
  },
}
