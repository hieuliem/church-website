import 'server-only'

type SourceResult<T> =
  | { available: true; data: T }
  | { available: false; error: string }

type GitHubCommit = {
  sha: string
  html_url: string
  commit: {
    message: string
    author: { date: string } | null
  }
}

type GitHubWorkflowRun = {
  id: number
  name: string
  event: string
  status: string
  conclusion: string | null
  head_branch: string
  head_sha: string
  html_url: string
  created_at: string
}

type GitHubPullRequest = {
  number: number
  title: string
  html_url: string
  updated_at: string
  head: { ref: string; sha: string }
}

type GitHubCheckRun = {
  name: string
  status: string
  conclusion: string | null
  details_url: string | null
  output?: { summary?: string; text?: string }
}

type GitHubIssueComment = {
  body: string | null
  user: { login: string } | null
}

type GitHubJob = {
  name: string
  status: string
  conclusion: string | null
  html_url: string
  runner_name: string | null
}

type GitHubOverview = {
  repository: string
  commit: {
    sha: string
    message: string
    date: string | null
    url: string
  }
  runs: Array<{
    id: number
    name: string
    event: string
    status: string
    conclusion: string | null
    branch: string
    sha: string
    url: string
    createdAt: string
  }>
  deploymentJobs: GitHubJob[] | null
  pullRequests: Array<{
    number: number
    title: string
    branch: string
    updatedAt: string
    url: string
    previewUrl: string | null
    previewState: string | null
  }>
}

type ContainerSnapshot = {
  checkedAt: string
  containers: Array<{
    name: string
    state: string
    status: string
    health: string | null
  }>
}

export type OperationsDashboardData = {
  generatedAt: string
  site: SourceResult<{ url: string; online: boolean; status: number | null; responseMs: number }>
  github: SourceResult<GitHubOverview>
  containers: SourceResult<ContainerSnapshot>
}

const githubAPI = 'https://api.github.com'
const fallbackRepository = 'hieuliem/church-website'

async function githubGet<T>(repository: string, token: string, path: string): Promise<T> {
  const response = await fetch(`${githubAPI}/repos/${repository}${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  })

  if (!response.ok) {
    throw new Error(`GitHub returned HTTP ${response.status} for ${path}.`)
  }

  return (await response.json()) as T
}

function getPreviewURL(checks: GitHubCheckRun[], comments: GitHubIssueComment[]): string | null {
  for (const check of checks) {
    const text = `${check.output?.summary ?? ''}\n${check.output?.text ?? ''}`
    const matches = text.match(/https:\/\/[a-zA-Z0-9.-]+\.vercel\.app[^\s)"<>]*/g) ?? []
    const url = matches.find((candidate) => {
      try {
        return new URL(candidate).hostname.endsWith('.vercel.app')
      } catch {
        return false
      }
    })
    if (url) return url.replace(/[.,;]+$/, '')
  }

  for (const comment of comments) {
    if (!comment.user?.login.toLowerCase().includes('vercel')) continue
    const matches = comment.body?.match(/https:\/\/[a-zA-Z0-9.-]+\.vercel\.app[^\s)"<>]*/g) ?? []
    const url = matches.find((candidate) => {
      try {
        return new URL(candidate).hostname.endsWith('.vercel.app')
      } catch {
        return false
      }
    })
    if (url) return url.replace(/[.,;]+$/, '')
  }

  return null
}

async function loadPullRequest(
  repository: string,
  token: string,
  pullRequest: GitHubPullRequest,
) {
  const [checksResult, comments] = await Promise.all([
    githubGet<{ check_runs: GitHubCheckRun[] }>(
      repository,
      token,
      `/commits/${pullRequest.head.sha}/check-runs?per_page=100`,
    ).catch((error: unknown) => {
      console.error(`Unable to load checks for PR #${pullRequest.number}.`, error)
      return null
    }),
    githubGet<GitHubIssueComment[]>(
      repository,
      token,
      `/issues/${pullRequest.number}/comments?per_page=30`,
    ).catch((error: unknown) => {
      console.error(`Unable to load preview comments for PR #${pullRequest.number}.`, error)
      return []
    }),
  ])

  const checks = checksResult?.check_runs ?? []
  const vercelCheck = checks.find((check) => check.name.toLowerCase().includes('vercel'))

  return {
    number: pullRequest.number,
    title: pullRequest.title,
    branch: pullRequest.head.ref,
    updatedAt: pullRequest.updated_at,
    url: pullRequest.html_url,
    previewUrl: getPreviewURL(checks, comments),
    previewState: vercelCheck?.conclusion ?? vercelCheck?.status ?? null,
  }
}

async function loadGitHubOverview(): Promise<GitHubOverview> {
  const token = process.env.GITHUB_READ_TOKEN
  if (!token) {
    throw new Error('Configure GITHUB_READ_TOKEN in the production environment to enable GitHub status.')
  }

  const repository = process.env.OPERATIONS_GITHUB_REPOSITORY || fallbackRepository
  if (!/^[\w.-]+\/[\w.-]+$/.test(repository)) {
    throw new Error('OPERATIONS_GITHUB_REPOSITORY must use owner/repository format.')
  }

  const [commit, workflowRuns, pullRequests] = await Promise.all([
    githubGet<GitHubCommit>(repository, token, '/commits/main'),
    githubGet<{ workflow_runs: GitHubWorkflowRun[] }>(
      repository,
      token,
      '/actions/runs?branch=main&per_page=8',
    ),
    githubGet<GitHubPullRequest[]>(repository, token, '/pulls?state=open&per_page=5&sort=updated'),
  ])

  const deploymentRun = workflowRuns.workflow_runs.find((run) => run.head_branch === 'main')
  const deploymentJobs = deploymentRun
    ? await githubGet<{ jobs: GitHubJob[] }>(
        repository,
        token,
        `/actions/runs/${deploymentRun.id}/jobs?per_page=30`,
      ).then((result) => result.jobs)
    : null

  const pullRequestStatuses = await Promise.all(
    pullRequests.map((pullRequest) => loadPullRequest(repository, token, pullRequest)),
  )

  return {
    repository,
    commit: {
      sha: commit.sha,
      message: commit.commit.message.split('\n')[0] || 'Commit',
      date: commit.commit.author?.date ?? null,
      url: commit.html_url,
    },
    runs: workflowRuns.workflow_runs.map((run) => ({
      id: run.id,
      name: run.name,
      event: run.event,
      status: run.status,
      conclusion: run.conclusion,
      branch: run.head_branch,
      sha: run.head_sha,
      url: run.html_url,
      createdAt: run.created_at,
    })),
    deploymentJobs,
    pullRequests: pullRequestStatuses,
  }
}

async function loadSiteStatus() {
  const url = (process.env.NEXT_PUBLIC_SERVER_URL || 'https://chungnhan.org').replace(/\/+$/, '')
  const startedAt = Date.now()
  const response = await fetch(url, {
    method: 'HEAD',
    cache: 'no-store',
    redirect: 'follow',
    signal: AbortSignal.timeout(6000),
  })

  return {
    url,
    online: response.ok,
    status: response.status,
    responseMs: Date.now() - startedAt,
  }
}

async function loadContainers(): Promise<ContainerSnapshot> {
  const url = process.env.OPERATIONS_DOCKER_STATUS_URL || 'http://docker-status:3031/status'
  const response = await fetch(url, {
    cache: 'no-store',
    signal: AbortSignal.timeout(6000),
  })

  if (!response.ok) {
    throw new Error(`Container monitor returned HTTP ${response.status}.`)
  }

  return (await response.json()) as ContainerSnapshot
}

async function loadSource<T>(name: string, loader: () => Promise<T>): Promise<SourceResult<T>> {
  try {
    return { available: true, data: await loader() }
  } catch (error) {
    console.error(`[OperationsDashboard] ${name} check failed.`, error)
    return {
      available: false,
      error: error instanceof Error ? error.message : `${name} status is unavailable.`,
    }
  }
}

export async function loadOperationsDashboard(): Promise<OperationsDashboardData> {
  const [site, github, containers] = await Promise.all([
    loadSource('Production site', loadSiteStatus),
    loadSource('GitHub', loadGitHubOverview),
    loadSource('Docker containers', loadContainers),
  ])

  return { generatedAt: new Date().toISOString(), site, github, containers }
}
