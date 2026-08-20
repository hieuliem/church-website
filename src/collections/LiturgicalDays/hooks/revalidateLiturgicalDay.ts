import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

export const revalidateLiturgicalDay: CollectionAfterChangeHook = ({ doc, previousDoc, req }) => {
  const affectsPublishedCalendar =
    doc._status === 'published' || previousDoc?._status === 'published'

  if (!req.context.disableRevalidate && affectsPublishedCalendar) {
    req.payload.logger.info(`Revalidating liturgical calendar: ${doc.titleVietnamese}`)
    revalidatePath('/calendar')
  }

  return doc
}

export const revalidateLiturgicalDayDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate && doc._status === 'published') {
    req.payload.logger.info(
      `Revalidating liturgical calendar after deletion: ${doc.titleVietnamese}`,
    )
    revalidatePath('/calendar')
  }

  return doc
}
