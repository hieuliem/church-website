import type { GlobalConfig } from 'payload'
import { visitField } from './Homepage/fields/visit'
import { livestreamField } from './Homepage/fields/livestream'
import { heroField } from './Homepage/fields/hero'
import { pastorWelcomeField } from './Homepage/fields/pastorWelcome'
import { parishInformation } from './Homepage/fields/parishInformation'
import { formationCarouselField } from './Homepage/fields/formationCarousel'
import { featuredArticleField } from './Homepage/fields/featuredArticle'
import { communityField } from './Homepage/fields/community'
import { revalidateHomepage } from './Homepage/hooks/revalidateHomepage'
import { canManageSiteContent, hideUnless } from '@/access/roles'

export const Homepage: GlobalConfig = {
  slug: 'homepage',

  label: 'Homepage',

  admin: {
    hidden: ({ user }) => hideUnless(user, ['administrator', 'editor']),
    group: 'Church Website',
    description: 'Manage the main homepage and hero presentation.',
  },

  access: {
    read: () => true,
    update: canManageSiteContent,
  },

  hooks: {
    afterChange: [revalidateHomepage],
  },

  fields: [
    heroField,
    pastorWelcomeField,
    parishInformation,
    formationCarouselField,
    featuredArticleField,
    communityField,
    visitField,
    livestreamField,
  ],
}
