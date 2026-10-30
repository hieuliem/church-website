const parishDomain = 'chungnhan.org'

/** Resolve internal links against the host selected by the incoming request. */
export function currentHostHref(href: string, siteURL: string): string {
  try {
    const url = new URL(href, siteURL)
    const hostname = url.hostname.toLowerCase()
    const isParishDomain = hostname === parishDomain || hostname.endsWith(`.${parishDomain}`)

    if (url.origin === new URL(siteURL).origin || isParishDomain) {
      return new URL(`${url.pathname}${url.search}${url.hash}`, siteURL).toString()
    }
  } catch {
    // Relative and non-URL values should pass through untouched.
  }

  return href
}
