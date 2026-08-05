import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { safeLoad } from '@/lib/safe-loader'
import { PastorParishPanel } from './PastorParishPanel'
import { FeaturedArticleSection } from '@/features/articles'

export async function HomepageContent() {
  const homepage = await safeLoad(async () => {
    const payload = await getPayload({
      config: configPromise,
    })

    return payload.findGlobal({
      slug: 'homepage',
      depth: 1,
    })
  }, 'HomepageContent')

  if (!homepage) {
    return null
  }

  return (
    <>
      <PastorParishPanel
        pastor={homepage.pastorWelcome}
        parishInformation={homepage.parishInformation}
      />

      <FeaturedArticleSection
        data={homepage.featuredArticle}
      />
    </>
  )
}
