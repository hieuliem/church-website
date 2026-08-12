import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

export const revalidateBulletin: CollectionAfterChangeHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate) {
    req.payload.logger.info(`Revalidating bulletin archive: ${doc.title}`)
    revalidatePath('/bulletins')
  }

  return doc
}

export const revalidateBulletinDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate) {
    req.payload.logger.info(`Revalidating bulletin archive after deletion: ${doc.title}`)
    revalidatePath('/bulletins')
  }

  return doc
}
