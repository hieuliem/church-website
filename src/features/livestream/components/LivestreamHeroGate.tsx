import { HomepageHeroSection } from '@/features/hero'
import {
    getCurrentBroadcast,
} from '@/integrations/broadcast/server'
import { safeLoad } from '@/lib/safe-loader'

import { LivestreamHero } from './LivestreamHero'

export async function LivestreamHeroGate() {
    const fallbackHero = <HomepageHeroSection />

    const resolution = await safeLoad(
        () => getCurrentBroadcast(),
        'CurrentBroadcast',
    )

    const broadcast = resolution?.broadcast

    if (!broadcast) {
        return fallbackHero
    }

    return (
        <LivestreamHero
            broadcast={broadcast}
        />
    )
}