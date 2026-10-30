const canonicalHostnames = new Set(['chungnhan.org', 'www.chungnhan.org'])

/** Keep links to the canonical site on the host currently serving the app. */
export function currentHostHref(href: string): string {
  try {
    const url = new URL(href)
    if (canonicalHostnames.has(url.hostname.toLowerCase())) {
      return `${url.pathname}${url.search}${url.hash}` || '/'
    }
  } catch {
    // Relative and non-URL values should pass through untouched.
  }

  return href
}
