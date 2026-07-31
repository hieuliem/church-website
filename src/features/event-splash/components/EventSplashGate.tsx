import type { EventSplash as EventSplashData } from '@/payload-types'

import { getActiveEventSplash } from '../lib/getActiveEventSplash'
import { EventSplash } from './EventSplash'
import { safeLoad } from '@/lib/safe-loader'

export async function EventSplashGate() {
    const splash = await safeLoad(
        () => getActiveEventSplash(),
        'EventSplash',
    )

    if (!splash) {
        return null
    }

    return <EventSplash splash={splash} />
}