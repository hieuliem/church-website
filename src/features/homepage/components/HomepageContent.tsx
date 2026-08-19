import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { FeaturedArticleSection } from '@/features/articles'
import { getFolderBulletins } from '@/features/bulletins'
import { safeLoad } from '@/lib/safe-loader'

import { PastorParishPanel } from './PastorParishPanel'

export async function HomepageContent() {
  const [homepage, bulletins] = await Promise.all([
    safeLoad(async () => {
      const payload = await getPayload({
        config: configPromise,
      })

      return payload.findGlobal({
        slug: 'homepage',
        depth: 2,
      })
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
        formationCarousel={homepage.formationCarousel}
        latestBulletin={bulletins[0]}
      />

      <FeaturedArticleSection data={homepage.featuredArticle} />
    </>
  )
}
