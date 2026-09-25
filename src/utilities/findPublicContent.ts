import configPromise from '@payload-config'
import { getPayload, type FindOptions, type SelectType } from 'payload'

import type { Config } from '@/payload-types'

import { readPublicContent } from './publicContentCache'

type PublicCollection = 'pages' | 'posts' | 'categories' | 'search'
type PublicFindOptions<T extends PublicCollection> = Pick<
  FindOptions<T, SelectType>,
  'collection' | 'depth' | 'limit' | 'page' | 'pagination' | 'sort' | 'where'
> & { select?: Config['collectionsSelect'][T] }

/** No request, user, draft, or access override can enter the shared public cache. */
export function findPublicContent<T extends PublicCollection>(options: PublicFindOptions<T>) {
  return readPublicContent(async () => {
    const payload = await getPayload({ config: configPromise })
    return payload.find({ ...options, draft: false, overrideAccess: false })
  }, ['find', JSON.stringify(options)])
}
