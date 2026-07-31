import { HomepageHeroSection } from '@/features/hero'

import { getFeaturedLivestream } from '../lib/getFeaturedLivestream'
import { LivestreamHero } from './LivestreamHero'
import { safeLoad } from '@/lib/safe-loader'

export async function LivestreamHeroGate() {
    const fallbackHero = <HomepageHeroSection />

    const livestream = await safeLoad(
        getFeaturedLivestream,
        'FeaturedLivestream',
    )

    if (!livestream) {
        return fallbackHero
    }

    return (
        <LivestreamHero
            livestream={livestream}
            fallback={fallbackHero}
        />
    )
}