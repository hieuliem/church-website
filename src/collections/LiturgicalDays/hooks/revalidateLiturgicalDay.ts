import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

export const revalidateLiturgicalDay: CollectionAfterChangeHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate) {
    req.payload.logger.info(`Revalidating liturgical calendar: ${doc.titleVietnamese}`)
    revalidatePath('/calendar')
  }

  return doc
}

export const revalidateLiturgicalDayDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate) {
    req.payload.logger.info(
      `Revalidating liturgical calendar after deletion: ${doc.titleVietnamese}`,
    )
    revalidatePath('/calendar')
  }

  return doc
}
