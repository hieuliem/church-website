import type { GlobalConfig } from 'payload'

import { revalidatePostsPage } from './PostsPage/hooks/revalidatePostsPage'

export const PostsPage: GlobalConfig = {
  slug: 'posts-page',
  label: 'Posts Page',

  admin: {
    group: 'Church Website',
    description: 'Manage the introduction shown above the public article archive.',
  },

  access: {
    read: () => true,
  },

  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      defaultValue: 'Parish Journal',
      admin: {
        description: 'Optional short label displayed above the page title.',
      },
    },
    {
      name: 'heading',
      type: 'text',
      defaultValue: 'Reflections & Stories',
      label: 'Page Title',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
      defaultValue: 'Reflections, parish news, and stories of faith from the CHỨNG NHÂN community.',
      admin: {
        rows: 4,
      },
      label: 'Introduction',
    },
  ],

  hooks: {
    afterChange: [revalidatePostsPage],
  },
}
