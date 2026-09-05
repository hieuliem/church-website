import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

export const revalidateParishEvent: CollectionAfterChangeHook = ({ doc, previousDoc, req }) => {
  const affectsPublishedCalendar =
    doc._status === 'published' || previousDoc?._status === 'published'

  if (!req.context.disableRevalidate && affectsPublishedCalendar) {
    req.payload.logger.info(`Revalidating parish calendar: ${doc.title}`)
    revalidatePath('/calendar')
    revalidatePath('/ministries/[slug]', 'page')
  }

  return doc
}

export const revalidateParishEventDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate && doc._status === 'published') {
    req.payload.logger.info(`Revalidating parish calendar after deletion: ${doc.title}`)
    revalidatePath('/calendar')
    revalidatePath('/ministries/[slug]', 'page')
  }

  return doc
}
