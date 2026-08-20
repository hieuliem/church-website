import type { AdminViewServerProps } from 'payload'

import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'

import type { BroadcastHealth, BroadcastHealthStatus } from '@/integrations/broadcast'
import { getBroadcastHealth } from '@/integrations/broadcast/server'

import './BroadcastCenter.css'
import Link from 'next/link'
import { canUseBroadcastCenter } from '@/access/roles'

const statusLabels: Record<BroadcastHealthStatus, string> = {
  healthy: 'System Healthy',
  degraded: 'Degraded',
  offline: 'Offline',
  hidden: 'Hidden',
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) {
    return '—'
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '—'
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/New_York',
  }).format(date)
}

function formatLabel(value: string | null | undefined): string {
  if (!value) {
    return '—'
  }

  return value
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function getRelevantStartTime(health: BroadcastHealth): string | null {
  const broadcast = health.resolution.broadcast

  if (!broadcast) {
    return null
  }

  return broadcast.actualStartTime ?? broadcast.scheduledStartTime
}

export async function BroadcastCenter({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const user = initPageResult.req.user

  /*
   * Payload Custom Views are public unless secured by the
   * component. Do not load server health information before
   * confirming that an authenticated Admin user exists.
   */
  if (!user || !canUseBroadcastCenter(initPageResult.req)) {
    return (
      <Gutter>
        <div className="broadcast-center__unauthorized">
          <h1>Editor access required</h1>

          <p>Your account does not have permission to view the Broadcast Center.</p>
        </div>
      </Gutter>
    )
  }

  let health: BroadcastHealth | null = null
  let loadError = false

  try {
    health = await getBroadcastHealth()
  } catch (error) {
    loadError = true

    console.error('[BroadcastCenter] Unable to load broadcast health.', error)
  }

  return (
    <DefaultTemplate
      i18n={initPageResult.req.i18n}
      locale={initPageResult.locale}
      params={params}
      payload={initPageResult.req.payload}
      permissions={initPageResult.permissions}
      searchParams={searchParams}
      user={user}
      visibleEntities={initPageResult.visibleEntities}
    >
      <Gutter className="broadcast-center">
        <header className="broadcast-center__header">
          <div>
            <p className="broadcast-center__eyebrow">CHỨNG NHÂN OPERATING SYSTEM</p>

            <h1 className="broadcast-center__title">Broadcast Center</h1>

            <p className="broadcast-center__intro">
              See what the homepage is showing, where the broadcast came from, and whether automatic
              fallback is active.
            </p>
          </div>

          <Link className="broadcast-center__refresh" href="/admin/broadcast-center">
            Refresh status
          </Link>
        </header>

        {loadError || !health ? (
          <section className="broadcast-center__error">
            <div
              aria-hidden="true"
              className="broadcast-center__status-dot broadcast-center__status-dot--offline"
            />

            <div>
              <h2>Health check unavailable</h2>

              <p>
                The Broadcast Center could not complete its status check. The public homepage
                fallback remains responsible for keeping the site available.
              </p>
            </div>
          </section>
        ) : (
          <BroadcastHealthPanel health={health} />
        )}
      </Gutter>
    </DefaultTemplate>
  )
}

function BroadcastHealthPanel({ health }: { health: BroadcastHealth }) {
  const broadcast = health.resolution.broadcast

  const startTime = getRelevantStartTime(health)

  return (
    <>
      <section className={`broadcast-center__hero broadcast-center__hero--${health.status}`}>
        <div className="broadcast-center__health">
          <div
            aria-hidden="true"
            className={`broadcast-center__status-dot broadcast-center__status-dot--${health.status}`}
          />

          <div>
            <p className="broadcast-center__health-label">{statusLabels[health.status]}</p>

            <p className="broadcast-center__health-message">{health.message}</p>
          </div>
        </div>

        {broadcast?.media.watchURL ? (
          <a
            className="broadcast-center__primary-action"
            href={broadcast.media.watchURL}
            rel="noreferrer"
            target="_blank"
          >
            Open broadcast
          </a>
        ) : null}
      </section>

      <section className="broadcast-center__grid">
        <StatusCard label="Current source" value={formatLabel(broadcast?.source)} />

        <StatusCard label="Current state" value={formatLabel(broadcast?.state)} />

        <StatusCard label="Confidence" value={formatLabel(broadcast?.confidence)} />

        <StatusCard label="Source mode" value={formatLabel(health.resolution.sourceMode)} />
      </section>

      <section className="broadcast-center__details">
        <div className="broadcast-center__details-heading">
          <div>
            <p className="broadcast-center__section-label">Current presentation</p>

            <h2>{broadcast?.title ?? 'No broadcast selected'}</h2>
          </div>

          <span className="broadcast-center__reason">{formatLabel(health.resolution.reason)}</span>
        </div>

        <dl className="broadcast-center__definition-list">
          <DetailRow label="Description" value={broadcast?.description || '—'} />

          <DetailRow label="Scheduled" value={formatDateTime(broadcast?.scheduledStartTime)} />

          <DetailRow label="Started" value={formatDateTime(broadcast?.actualStartTime)} />

          <DetailRow label="Relevant start" value={formatDateTime(startTime)} />

          <DetailRow
            label="Ended"
            value={formatDateTime(broadcast?.actualEndTime ?? broadcast?.scheduledEndTime)}
          />

          <DetailRow label="Resolved" value={formatDateTime(health.resolution.resolvedAt)} />

          <DetailRow label="Health checked" value={formatDateTime(health.checkedAt)} />
        </dl>
      </section>

      <section className="broadcast-center__providers">
        <ProviderStatus
          description={
            broadcast?.source === 'youtube'
              ? 'YouTube supplied the current broadcast.'
              : health.resolution.reason === 'youtube-unavailable'
                ? 'YouTube could not be reached. Payload is serving the fallback.'
                : health.resolution.reason === 'youtube-empty'
                  ? 'YouTube returned no eligible broadcast.'
                  : 'YouTube is standing by.'
          }
          isActive={broadcast?.source === 'youtube'}
          name="YouTube"
        />

        <ProviderStatus
          description={
            broadcast?.source === 'payload'
              ? 'The manual Payload livestream is active.'
              : 'The manual fallback remains available when configured.'
          }
          isActive={broadcast?.source === 'payload'}
          name="Payload fallback"
        />

        <ProviderStatus
          description={
            broadcast
              ? 'The homepage is presenting the selected broadcast.'
              : 'The homepage is using its standard CMS Hero.'
          }
          isActive={Boolean(broadcast)}
          name="Homepage"
        />
      </section>
    </>
  )
}

function StatusCard({ label, value }: { label: string; value: string }) {
  return (
    <article className="broadcast-center__card">
      <p>{label}</p>
      <strong>{value}</strong>
    </article>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="broadcast-center__detail-row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}

function ProviderStatus({
  name,
  description,
  isActive,
}: {
  name: string
  description: string
  isActive: boolean
}) {
  return (
    <article className="broadcast-center__provider">
      <div className="broadcast-center__provider-heading">
        <span
          aria-hidden="true"
          className={
            isActive
              ? 'broadcast-center__provider-indicator broadcast-center__provider-indicator--active'
              : 'broadcast-center__provider-indicator'
          }
        />

        <h3>{name}</h3>
      </div>

      <p>{description}</p>

      <span className="broadcast-center__provider-state">{isActive ? 'Active' : 'Standby'}</span>
    </article>
  )
}
