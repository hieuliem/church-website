import { HomepageHeroSection } from '@/features/hero'

import { getFeaturedLivestream } from '../lib/getFeaturedLivestream'
import { LivestreamHero } from './LivestreamHero'

export async function LivestreamHeroGate() {
    const fallbackHero = <HomepageHeroSection />

    try {
        const livestream = await getFeaturedLivestream()

        if (!livestream) {
            return fallbackHero
        }

        return (
            <LivestreamHero
                livestream={livestream}
                fallback={fallbackHero}
            />
        )
    } catch (error) {
        console.error(
            'Unable to load featured livestream:',
            error,
        )

        return fallbackHero
    }
}