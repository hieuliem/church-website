import { getEventSplashCandidates } from '../lib/getActiveEventSplash'
import { ScheduledEventSplash } from './ScheduledEventSplash'
import { safeLoad } from '@/lib/safe-loader'

export async function EventSplashGate() {
  const splashes = await safeLoad(getEventSplashCandidates, 'EventSplash')
  if (!splashes?.length) return null
  return <ScheduledEventSplash splashes={splashes} />
}
