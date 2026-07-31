import { getActiveEventSplash } from '../lib/getActiveEventSplash'
import { EventSplash } from './EventSplash'

export async function EventSplashGate() {
    try {
        const splash = await getActiveEventSplash()

        if (!splash) {
            return null
        }

        return <EventSplash splash={splash} />
    } catch (error) {
        console.error('Unable to load active event splash:', error)
        return null
    }
}