import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { HomepageHero } from './HomepageHero'
import { safeLoad } from '@/lib/safe-loader'

export async function HomepageHeroSection() {
    const homepage = await safeLoad(
        async () => {
            const payload = await getPayload({
                config: configPromise,
            })

            return payload.findGlobal({
                slug: 'homepage',
                depth: 1,
            })
        },
        'HomepageHero',
    )

    return <HomepageHero hero={homepage?.hero} />
}