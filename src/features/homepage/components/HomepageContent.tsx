import { getCachedGlobal } from '@/utilities/getGlobals'

import { FeaturedArticleSection } from '@/features/articles'
import { getFolderBulletins } from '@/features/bulletins'
import { safeLoad } from '@/lib/safe-loader'

import { PastorParishPanel } from './PastorParishPanel'

export async function HomepageContent() {
  const [homepage, bulletins] = await Promise.all([
    safeLoad(async () => {
      return getCachedGlobal('homepage', 2)()
    }, 'HomepageContent'),
    getFolderBulletins(1),
  ])

  if (!homepage) {
    return null
  }

  return (
    <>
      <PastorParishPanel
        pastor={homepage.pastorWelcome}
        parishInformation={homepage.parishInformation}
        vaticanNews={homepage.vaticanNews}
        formationCarousel={homepage.formationCarousel}
        latestBulletin={bulletins[0]}
      />

      <FeaturedArticleSection data={homepage.featuredArticle} />
    </>
  )
}
