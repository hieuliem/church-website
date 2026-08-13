import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

function isBulletinPDF(doc: { mimeType?: string | null }) {
  return doc.mimeType === 'application/pdf'
}

export const revalidateMediaBulletin: CollectionAfterChangeHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate && isBulletinPDF(doc)) {
    req.payload.logger.info(`Revalidating bulletin pages after PDF update: ${doc.filename}`)
    revalidatePath('/')
    revalidatePath('/bulletins')
  }

  return doc
}

export const revalidateMediaBulletinDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate && isBulletinPDF(doc)) {
    req.payload.logger.info(`Revalidating bulletin pages after PDF deletion: ${doc.filename}`)
    revalidatePath('/')
    revalidatePath('/bulletins')
  }

  return doc
}
