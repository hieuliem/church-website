import Script from 'next/script'

const CLOUDFLARE_BEACON_SRC = 'https://static.cloudflareinsights.com/beacon.min.js'
const CLOUDFLARE_TOKEN_PATTERN = /^[a-zA-Z0-9_-]{16,128}$/

export function resolveCloudflareAnalyticsToken({
  rawToken,
  isDraftMode,
  isLocalHost,
}: {
  rawToken?: string | null
  isDraftMode: boolean
  isLocalHost: boolean
}): string | null {
  if (isDraftMode || isLocalHost) {
    return null
  }

  const token = rawToken?.trim()
  if (!token || !CLOUDFLARE_TOKEN_PATTERN.test(token)) {
    return null
  }

  return token
}

type CloudflareWebAnalyticsProps = {
  token?: string | null
}

export function CloudflareWebAnalytics({ token }: CloudflareWebAnalyticsProps) {
  if (!token) {
    return null
  }

  return (
    <Script
      data-cf-beacon={JSON.stringify({ token })}
      id="cloudflare-web-analytics"
      src={CLOUDFLARE_BEACON_SRC}
      strategy="afterInteractive"
    />
  )
}
