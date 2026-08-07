import type { GlobalConfig } from 'payload'
import { visitField } from './Homepage/fields/visit'
import { livestreamField } from './Homepage/fields/livestream'
import { heroField } from './Homepage/fields/hero'
import { pastorWelcomeField } from './Homepage/fields/pastorWelcome'
import { parishInformation } from './Homepage/fields/parishInformation'
import { featuredArticleField } from './Homepage/fields/featuredArticle'
import { communityField } from './Homepage/fields/community'

export const Homepage: GlobalConfig = {
  slug: 'homepage',

  label: 'Homepage',

  admin: {
    group: 'Church Website',
    description: 'Manage the main homepage and hero presentation.',
  },

  access: {
    read: () => true,
  },

  fields: [
    heroField,
    pastorWelcomeField,
    parishInformation,
    featuredArticleField,
    communityField,
    visitField,
    livestreamField,
  ],
}
