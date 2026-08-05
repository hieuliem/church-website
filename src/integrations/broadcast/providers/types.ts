import type { Broadcast, BroadcastSource } from '../types'

export type BroadcastProviderResult = {
  broadcast: Broadcast | null
  source: BroadcastSource
}

export interface BroadcastProvider {
  readonly source: BroadcastSource

  getCurrentBroadcast(options?: { now?: Date }): Promise<BroadcastProviderResult>
}
