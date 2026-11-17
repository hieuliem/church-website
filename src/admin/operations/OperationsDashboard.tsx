import type { AdminViewServerProps } from 'payload'

import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import Link from 'next/link'

import { hasRole } from '@/access/roles'
import { loadOperationsDashboard } from '@/features/operations/server/loadOperationsDashboard'

import './OperationsDashboard.css'

function formatDate(value: string | null | undefined) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/New_York',
  }).format(date)
}

function stateLabel(status: string | null | undefined) {
  if (!status) return 'Unknown'
  return status
    .split(/[-_ ]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function StateBadge({ value }: { value: string }) {
  const normalized = value.toLowerCase()
  const tone =
    normalized === 'success' ||
    normalized === 'completed' ||
    normalized === 'running' ||
    normalized === 'healthy'
      ? 'good'
      : normalized === 'failure' ||
          normalized === 'cancelled' ||
          normalized === 'unhealthy' ||
          normalized === 'exited' ||
          normalized === 'dead'
        ? 'bad'
        : 'pending'

  return <span className={`operations__badge operations__badge--${tone}`}>{stateLabel(value)}</span>
}

export async function OperationsDashboard({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const user = initPageResult.req.user

  if (!user || !hasRole(user, ['administrator'])) {
    return (
      <Gutter>
        <div className="operations__notice">
          <h1>Administrator access required</h1>
          <p>The Operations Dashboard is available only to site administrators.</p>
        </div>
      </Gutter>
    )
  }

  const dashboard = await loadOperationsDashboard()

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
      <Gutter className="operations">
        <header className="operations__header">
          <div>
            <p className="operations__eyebrow">CHỨNG NHÂN OPERATING SYSTEM</p>
            <h1>Operations Dashboard</h1>
            <p className="operations__intro">
              Read-only status for production, Docker, GitHub Actions, pull requests, and previews.
            </p>
            <p className="operations__updated">Checked {formatDate(dashboard.generatedAt)} ET</p>
          </div>
          <Link className="operations__refresh" href="/admin/operations">
            Refresh status
          </Link>
        </header>

        <section className="operations__summary" aria-label="Production status">
          <article className="operations__card">
            <p className="operations__label">Production website</p>
            {dashboard.site.available ? (
              <>
                <StateBadge value={dashboard.site.data.online ? 'success' : 'failure'} />
                <p className="operations__detail">
                  HTTP {dashboard.site.data.status ?? 'unavailable'} ·{' '}
                  {dashboard.site.data.responseMs} ms
                </p>
                <a href={dashboard.site.data.url} rel="noreferrer" target="_blank">
                  Open live site
                </a>
              </>
            ) : (
              <p className="operations__error">{dashboard.site.error}</p>
            )}
          </article>

          <article className="operations__card">
            <p className="operations__label">Docker containers</p>
            {dashboard.containers.available ? (
              <>
                <strong className="operations__metric">
                  {dashboard.containers.data.containers.filter(
                    (container) => container.state === 'running',
                  ).length}{' '}
                  / {dashboard.containers.data.containers.length} running
                </strong>
                <p className="operations__detail">
                  Updated {formatDate(dashboard.containers.data.checkedAt)}
                </p>
              </>
            ) : (
              <p className="operations__error">{dashboard.containers.error}</p>
            )}
          </article>

          <article className="operations__card">
            <p className="operations__label">Latest main commit</p>
            {dashboard.github.available ? (
              <>
                <a href={dashboard.github.data.commit.url} rel="noreferrer" target="_blank">
                  {dashboard.github.data.commit.sha.slice(0, 7)} ·{' '}
                  {dashboard.github.data.commit.message}
                </a>
                <p className="operations__detail">{formatDate(dashboard.github.data.commit.date)}</p>
              </>
            ) : (
              <p className="operations__error">{dashboard.github.error}</p>
            )}
          </article>
        </section>

        <div className="operations__columns">
          <section className="operations__panel">
            <div className="operations__panel-heading">
              <div>
                <p className="operations__eyebrow">Runtime</p>
                <h2>Production containers</h2>
              </div>
            </div>
            {dashboard.containers.available ? (
              dashboard.containers.data.containers.length ? (
                <ul className="operations__list">
                  {dashboard.containers.data.containers.map((container) => (
                    <li className="operations__row" key={container.name}>
                      <div>
                        <strong>{container.name}</strong>
                        <p>{container.status}</p>
                      </div>
                      <StateBadge
                        value={
                          container.state !== 'running'
                            ? container.state
                            : (container.health ?? 'running')
                        }
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="operations__empty">No monitored containers were returned.</p>
              )
            ) : (
              <p className="operations__error">{dashboard.containers.error}</p>
            )}
          </section>

          <section className="operations__panel">
            <div className="operations__panel-heading">
              <div>
                <p className="operations__eyebrow">Continuous delivery</p>
                <h2>GitHub Actions</h2>
              </div>
              {dashboard.github.available ? (
                <a
                  href={`https://github.com/${dashboard.github.data.repository}/actions`}
                  rel="noreferrer"
                  target="_blank"
                >
                  All workflows
                </a>
              ) : null}
            </div>
            {dashboard.github.available ? (
              <>
                {dashboard.github.data.deploymentJobs?.length ? (
                  <div className="operations__deployment">
                    <h3>Latest main deployment</h3>
                    {dashboard.github.data.deploymentJobs.map((job) => (
                      <div className="operations__row" key={job.name}>
                        <div>
                          <a href={job.html_url} rel="noreferrer" target="_blank">
                            {job.name}
                          </a>
                          {job.runner_name ? <p>Runner: {job.runner_name}</p> : null}
                        </div>
                        <StateBadge value={job.conclusion ?? job.status} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="operations__empty">No main-branch deployment has run yet.</p>
                )}
                <ul className="operations__list">
                  {dashboard.github.data.runs.map((run) => (
                    <li className="operations__row" key={run.id}>
                      <div>
                        <a href={run.url} rel="noreferrer" target="_blank">
                          {run.name}
                        </a>
                        <p>
                          {run.branch} · {run.event} · {formatDate(run.createdAt)}
                        </p>
                      </div>
                      <StateBadge value={run.conclusion ?? run.status} />
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <div className="operations__notice">
                <p>{dashboard.github.error}</p>
                <p>
                  Add a fine-grained repository token with read-only Actions, Checks, Contents, Issues,
                  and Pull requests permissions to <code>GITHUB_READ_TOKEN</code> in{' '}
                  <code>.env.production</code>.
                </p>
              </div>
            )}
          </section>
        </div>

        <section className="operations__panel">
          <div className="operations__panel-heading">
            <div>
              <p className="operations__eyebrow">Review and preview</p>
              <h2>Open pull requests</h2>
            </div>
          </div>
          {dashboard.github.available ? (
            dashboard.github.data.pullRequests.length ? (
              <ul className="operations__list">
                {dashboard.github.data.pullRequests.map((pullRequest) => (
                  <li className="operations__row" key={pullRequest.number}>
                    <div>
                      <a href={pullRequest.url} rel="noreferrer" target="_blank">
                        #{pullRequest.number} · {pullRequest.title}
                      </a>
                      <p>
                        {pullRequest.branch} · Updated {formatDate(pullRequest.updatedAt)}
                        {pullRequest.previewState
                          ? ` · Preview ${stateLabel(pullRequest.previewState)}`
                          : ''}
                      </p>
                    </div>
                    {pullRequest.previewUrl ? (
                      <a href={pullRequest.previewUrl} rel="noreferrer" target="_blank">
                        Open preview
                      </a>
                    ) : (
                      <span className="operations__muted">Preview link unavailable</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="operations__empty">No open pull requests.</p>
            )
          ) : (
            <p className="operations__empty">Configure GitHub access to see previews and pull requests.</p>
          )}
        </section>
      </Gutter>
    </DefaultTemplate>
  )
}
