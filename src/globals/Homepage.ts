import type { Field, GlobalConfig } from 'payload'
import { visitField } from './Homepage/fields/visit'
import { livestreamField } from './Homepage/fields/livestream'
import { heroField } from './Homepage/fields/hero'
import { pastorWelcomeField } from './Homepage/fields/pastorWelcome'
import { parishInformation } from './Homepage/fields/parishInformation'
import { vaticanNewsField } from './Homepage/fields/vaticanNews'
import { formationCarouselField } from './Homepage/fields/formationCarousel'
import { featuredArticleField } from './Homepage/fields/featuredArticle'
import { communityField } from './Homepage/fields/community'
import { revalidateHomepage } from './Homepage/hooks/revalidateHomepage'
import { canManageSiteContent, hideUnless } from '@/access/roles'

function homepageSection(label: string, field: Field): Field {
  return {
    type: 'collapsible',
    label,
    admin: {
      initCollapsed: true,
    },
    // The collapsible owns the visible section label. Suppressing the inner
    // group label avoids repeating the same heading when the panel opens.
    fields: [{ ...field, label: false } as Field],
  }
}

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
    homepageSection('Hero Section', heroField),
    homepageSection('Pastor Welcome', pastorWelcomeField),
    homepageSection('Parish Information', parishInformation),
    homepageSection('Vatican News', vaticanNewsField),
    homepageSection('Weekly Faith Formation Carousel', formationCarouselField),
    homepageSection('Featured Parish Article', featuredArticleField),
    homepageSection('Community in Action', communityField),
    homepageSection('Plan Your Visit', visitField),
    homepageSection('Sunday Livestream', livestreamField),
  ],
}
