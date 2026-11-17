import { createServer } from 'node:http'

const port = Number(process.env.PORT || 3031)
const dockerApiURL = process.env.DOCKER_API_URL || 'http://docker-socket-proxy:2375'
const monitoredLabel = 'com.church-website.monitor'

function sendJSON(response, status, value) {
  response.writeHead(status, {
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
  })
  response.end(JSON.stringify(value))
}

const server = createServer(async (request, response) => {
  if (request.method !== 'GET') {
    sendJSON(response, 405, { error: 'Method not allowed.' })
    return
  }

  if (request.url === '/health') {
    sendJSON(response, 200, { status: 'ok' })
    return
  }

  if (request.url !== '/status') {
    sendJSON(response, 404, { error: 'Not found.' })
    return
  }

  try {
    const dockerResponse = await fetch(`${dockerApiURL}/containers/json?all=1`, {
      signal: AbortSignal.timeout(4000),
    })

    if (!dockerResponse.ok) {
      throw new Error(`Docker API returned HTTP ${dockerResponse.status}.`)
    }

    const containers = await dockerResponse.json()
    if (!Array.isArray(containers)) {
      throw new Error('Docker API returned an invalid container list.')
    }

    const monitored = containers.flatMap((container) => {
      if (container?.Labels?.[monitoredLabel] !== 'true') return []

      const healthMatch = String(container.Status || '').match(/\((healthy|unhealthy|health: starting)\)/)
      const state = String(container.State || 'unknown')

      return [
        {
          name: String(container.Labels['com.church-website.monitor-name'] || 'Container'),
          state,
          status: String(container.Status || state),
          health: healthMatch?.[1] || null,
        },
      ]
    })

    sendJSON(response, 200, { checkedAt: new Date().toISOString(), containers: monitored })
  } catch (error) {
    console.error('Unable to read monitored Docker container status.', error)
    sendJSON(response, 503, { error: 'Container status is temporarily unavailable.' })
  }
})

server.listen(port, '0.0.0.0')
