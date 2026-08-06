export type ProviderHealthStatus = 'healthy' | 'warning' | 'error' | 'standby' | 'unknown'

export type ProviderHealthCardData = {
  id: 'youtube' | 'payload' | 'resolver' | 'homepage'
  title: string
  status: ProviderHealthStatus
  statusLabel: string
  message: string
  detailLabel?: string
  detailValue?: string
}
