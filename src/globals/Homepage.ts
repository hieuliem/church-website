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
