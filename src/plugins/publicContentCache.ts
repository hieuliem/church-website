import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, Plugin } from 'payload'
import { revalidateTag } from 'next/cache'

import { PUBLIC_CONTENT_TAG } from '@/utilities/publicContentCache'

const publicCollections = new Set([
  'pages',
  'posts',
  'categories',
  'ministries',
  'bulletins',
  'media',
  'payload-folders',
  'livestreams',
  'event-splashes',
  'hymns',
  'calendar-hymn-sets',
  'hymn-authors',
  'mass-moments',
  'liturgical-seasons',
  'liturgical-days',
  'reading-references',
  'parish-events',
  'redirects',
  'search',
  'forms',
])

function expirePublicContent() {
  try {
    revalidateTag(PUBLIC_CONTENT_TAG, { expire: 0 })
  } catch (error) {
    // Standalone Payload scripts/tests have no Next cache context. Their changes
    // are picked up by the hourly TTL; do not fail a successful database write.
    if (error instanceof Error && error.message.includes('static generation store missing')) return
    throw error
  }
}

const invalidateChange: CollectionAfterChangeHook = ({ doc, previousDoc, req }) => {
  // Draft autosaves do not change public content. In particular, Payload may
  // perform an autosave while the Admin route is rendering, where Next.js
  // forbids cache revalidation. Invalidate when content becomes/remains public
  // or when a previously published document is unpublished.
  const draftOnlyChange = doc?._status === 'draft' && previousDoc?._status !== 'published'
  if (!req.context.disableRevalidate && !draftOnlyChange) expirePublicContent()
  return doc
}
const invalidateDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate && doc?._status !== 'draft') expirePublicContent()
  return doc
}

/** Include related media and folders, so populated documents cannot retain old content. */
export const publicContentCachePlugin: Plugin = (config) => ({
  ...config,
  folders:
    config.folders === false
      ? false
      : {
          ...config.folders,
          collectionOverrides: [
            ...(config.folders?.collectionOverrides ?? []),
            ({ collection }) => ({
              ...collection,
              hooks: {
                ...collection.hooks,
                afterChange: [...(collection.hooks?.afterChange ?? []), invalidateChange],
                afterDelete: [...(collection.hooks?.afterDelete ?? []), invalidateDelete],
              },
            }),
          ],
        },
  collections: config.collections?.map((collection) =>
    publicCollections.has(collection.slug)
      ? {
          ...collection,
          hooks: {
            ...collection.hooks,
            afterChange: [...(collection.hooks?.afterChange ?? []), invalidateChange],
            afterDelete: [...(collection.hooks?.afterDelete ?? []), invalidateDelete],
          },
        }
      : collection,
  ),
  globals: config.globals?.map((global) => ({
    ...global,
    hooks: {
      ...global.hooks,
      afterChange: [
        ...(global.hooks?.afterChange ?? []),
        ({ doc, req }) => {
          if (!req.context.disableRevalidate) expirePublicContent()
          return doc
        },
      ],
    },
  })),
})
