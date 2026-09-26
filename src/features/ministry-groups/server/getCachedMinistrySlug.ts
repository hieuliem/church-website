import { readPublicContent } from '@/utilities/publicContentCache'
import { resolveMinistrySlug } from './resolveMinistrySlug'

export function getCachedMinistrySlug(name: string, preferSubdomain = false) {
  return readPublicContent(
    () => resolveMinistrySlug(name, preferSubdomain),
    ['ministry-alias', name, String(preferSubdomain)],
  )
}
