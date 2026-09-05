import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

export const revalidateMinistry: CollectionAfterChangeHook = ({ doc, previousDoc, req }) => {
  if (!req.context.disableRevalidate) {
    if (doc.slug) revalidatePath(`/ministries/${doc.slug}`)
    if (previousDoc?.slug && previousDoc.slug !== doc.slug) {
      revalidatePath(`/ministries/${previousDoc.slug}`)
    }
    revalidatePath('/ministries')
  }
  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate) {
    if (doc?.slug) revalidatePath(`/ministries/${doc.slug}`)
    revalidatePath('/ministries')
  }
  return doc
}
