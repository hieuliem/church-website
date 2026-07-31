import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { HomepageHero } from './HomepageHero'

export async function HomepageHeroSection() {
    try {
        const payload = await getPayload({
            config: configPromise,
        })

        const homepage = await payload.findGlobal({
            slug: 'homepage',
            depth: 1,
        })

        return <HomepageHero hero={homepage.hero} />
    } catch (error) {
        console.error('Unable to load the homepage hero:', error)

        return <HomepageHero />
    }
}