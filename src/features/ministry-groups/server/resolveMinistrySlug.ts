import 'server-only'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

// Query on every request so publishing an alias never requires a rebuild.
export async function resolveMinistrySlug(name: string, preferSubdomain = false): Promise<string> {
  const payload = await getPayload({ config: configPromise })
  const fields = preferSubdomain ? ['subdomainName', 'slug'] : ['slug', 'subdomainName']
  for (const field of fields) {
    const result = await payload.find({
      collection: 'ministries',
      depth: 0,
      limit: 1,
      pagination: false,
      overrideAccess: true,
      draft: false,
      select: { slug: true },
      where: { [field]: { equals: name }, _status: { equals: 'published' } },
    })
    if (result.docs[0]?.slug) return result.docs[0].slug
  }
  // Preserve legacy ministry pages backed by media folders.
  return name
}
