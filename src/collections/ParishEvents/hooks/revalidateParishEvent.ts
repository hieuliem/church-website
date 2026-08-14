import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

export const revalidateParishEvent: CollectionAfterChangeHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate) {
    req.payload.logger.info(`Revalidating parish calendar: ${doc.title}`)
    revalidatePath('/calendar')
  }

  return doc
}

export const revalidateParishEventDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate) {
    req.payload.logger.info(`Revalidating parish calendar after deletion: ${doc.title}`)
    revalidatePath('/calendar')
  }

  return doc
}
