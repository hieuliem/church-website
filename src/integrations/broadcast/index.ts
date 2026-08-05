export { createBroadcastResolver, type BroadcastResolverDependencies } from './resolver'

export { mapPayloadLivestreamToBroadcast, payloadBroadcastProvider } from './providers/payload'

export type {
  Broadcast,
  BroadcastConfidence,
  BroadcastMedia,
  BroadcastResolution,
  BroadcastResolutionReason,
  BroadcastResolverOptions,
  BroadcastSource,
  BroadcastSourceMode,
  BroadcastState,
} from './types'

export type { BroadcastProvider, BroadcastProviderResult } from './providers/types'
