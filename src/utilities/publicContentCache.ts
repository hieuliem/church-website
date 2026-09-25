import { unstable_cache } from 'next/cache'

export const PUBLIC_CONTENT_TAG = 'public-content'

/** Only anonymous public data belongs here. Keep error fallbacks outside the cache. */
export function readPublicContent<T>(loader: () => Promise<T>, key: string[]) {
  return unstable_cache(loader, ['public-content-v1', ...key], {
    tags: [PUBLIC_CONTENT_TAG],
    revalidate: 3600,
  })()
}
