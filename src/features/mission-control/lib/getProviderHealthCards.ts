import type {
  BroadcastHealth,
  BroadcastHealthStatus,
  BroadcastResolutionReason,
} from '@/integrations/broadcast'

import type { ProviderHealthCardData, ProviderHealthStatus } from '../types'

function mapSystemStatus(status: BroadcastHealthStatus): ProviderHealthStatus {
  switch (status) {
    case 'healthy':
      return 'healthy'

    case 'degraded':
      return 'warning'

    case 'offline':
      return 'error'

    case 'hidden':
      return 'standby'
  }
}

function getYouTubeCard({
  health,
  reason,
  isSelected,
}: {
  health: BroadcastHealth
  reason: BroadcastResolutionReason
  isSelected: boolean
}): ProviderHealthCardData {
  if (isSelected) {
    return {
      id: 'youtube',
      title: 'YouTube',
      status: 'healthy',
      statusLabel: 'Connected',
      message: 'YouTube supplied the current broadcast.',
      detailLabel: 'Broadcast state',
      detailValue: health.resolution.broadcast?.state ?? 'Unknown',
    }
  }

  if (reason === 'youtube-unavailable') {
    return {
      id: 'youtube',
      title: 'YouTube',
      status: 'error',
      statusLabel: 'Unavailable',
      message: 'YouTube could not be reached. The manual fallback is protecting the homepage.',
      detailLabel: 'Fallback',
      detailValue: 'Payload',
    }
  }

  if (reason === 'youtube-empty') {
    return {
      id: 'youtube',
      title: 'YouTube',
      status: 'warning',
      statusLabel: 'No broadcast',
      message: 'YouTube responded, but no eligible broadcast was found.',
      detailLabel: 'Resolver result',
      detailValue: 'Payload fallback',
    }
  }

  if (health.resolution.sourceMode === 'manual') {
    return {
      id: 'youtube',
      title: 'YouTube',
      status: 'standby',
      statusLabel: 'Bypassed',
      message: 'Manual mode is active, so YouTube was not selected.',
      detailLabel: 'Source mode',
      detailValue: 'Manual',
    }
  }

  if (health.resolution.sourceMode === 'hidden') {
    return {
      id: 'youtube',
      title: 'YouTube',
      status: 'standby',
      statusLabel: 'Standby',
      message: 'Broadcast presentation is currently hidden.',
      detailLabel: 'Source mode',
      detailValue: 'Hidden',
    }
  }

  return {
    id: 'youtube',
    title: 'YouTube',
    status: 'standby',
    statusLabel: 'Standby',
    message: 'YouTube is available for automatic broadcast discovery.',
  }
}

function getPayloadCard({
  health,
  isSelected,
}: {
  health: BroadcastHealth
  isSelected: boolean
}): ProviderHealthCardData {
  if (isSelected) {
    return {
      id: 'payload',
      title: 'Payload fallback',
      status: health.status === 'degraded' ? 'warning' : 'healthy',
      statusLabel: 'Active',
      message:
        health.status === 'degraded'
          ? 'The manual fallback is protecting the homepage.'
          : 'A manually selected Payload broadcast is active.',
      detailLabel: 'Confidence',
      detailValue: health.resolution.broadcast?.confidence ?? 'Unknown',
    }
  }

  return {
    id: 'payload',
    title: 'Payload fallback',
    status: 'standby',
    statusLabel: 'Ready',
    message: 'The manual fallback remains available when configured.',
  }
}

function getResolverCard(health: BroadcastHealth): ProviderHealthCardData {
  return {
    id: 'resolver',
    title: 'Broadcast Resolver',
    status: mapSystemStatus(health.status),
    statusLabel:
      health.status === 'healthy'
        ? 'Operational'
        : health.status === 'degraded'
          ? 'Fallback active'
          : health.status === 'hidden'
            ? 'Hidden'
            : 'Unavailable',
    message: health.message,
    detailLabel: 'Source mode',
    detailValue: health.resolution.sourceMode,
  }
}

function getHomepageCard(health: BroadcastHealth): ProviderHealthCardData {
  const broadcast = health.resolution.broadcast

  if (health.status === 'hidden') {
    return {
      id: 'homepage',
      title: 'Homepage',
      status: 'standby',
      statusLabel: 'CMS Hero',
      message: 'Broadcast presentation is hidden. The standard homepage Hero is displayed.',
    }
  }

  if (!broadcast) {
    return {
      id: 'homepage',
      title: 'Homepage',
      status: health.status === 'offline' ? 'warning' : 'standby',
      statusLabel: 'CMS Hero',
      message: 'No broadcast is selected. The standard homepage Hero remains available.',
    }
  }

  return {
    id: 'homepage',
    title: 'Homepage',
    status: health.status === 'degraded' ? 'warning' : 'healthy',
    statusLabel: 'Connected',
    message: 'The homepage is presenting the selected broadcast.',
    detailLabel: 'Current state',
    detailValue: broadcast.state,
  }
}

export function getProviderHealthCards(health: BroadcastHealth): ProviderHealthCardData[] {
  const selectedSource = health.resolution.broadcast?.source

  return [
    getYouTubeCard({
      health,
      reason: health.resolution.reason,
      isSelected: selectedSource === 'youtube',
    }),
    getPayloadCard({
      health,
      isSelected: selectedSource === 'payload',
    }),
    getResolverCard(health),
    getHomepageCard(health),
  ]
}
