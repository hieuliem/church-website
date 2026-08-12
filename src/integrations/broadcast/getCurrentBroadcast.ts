import 'server-only'

import { createBroadcastResolver } from './resolver'
import type { BroadcastResolverOptions } from './types'
import { payloadBroadcastProvider } from './providers/payload'
import { youtubeBroadcastProvider } from './providers/youtube'

const resolveBroadcast = createBroadcastResolver({
  youtubeProvider: youtubeBroadcastProvider,
  payloadProvider: payloadBroadcastProvider,
})

export function getCurrentBroadcast(options: BroadcastResolverOptions = {}) {
  return resolveBroadcast(options)
}
