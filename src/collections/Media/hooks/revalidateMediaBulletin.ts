import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

function isBulletinPDF(doc: { mimeType?: string | null }) {
  return doc.mimeType === 'application/pdf'
}

function isImage(doc: { mimeType?: string | null }) {
  return doc.mimeType?.startsWith('image/') ?? false
}

function revalidateMinistryPages(
  doc: { filename?: string | null },
  req: Parameters<CollectionAfterChangeHook>[0]['req'],
) {
  req.payload.logger.info(`Revalidating ministry pages after image update: ${doc.filename}`)
  revalidatePath('/ministries', 'layout')
}

export const revalidateMediaBulletin: CollectionAfterChangeHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate) {
    if (isImage(doc)) {
      revalidateMinistryPages(doc, req)
    }

    if (isBulletinPDF(doc)) {
      req.payload.logger.info(`Revalidating bulletin pages after PDF update: ${doc.filename}`)
      revalidatePath('/')
      revalidatePath('/bulletins')
    }
  }

  return doc
}

export const revalidateMediaBulletinDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate) {
    if (isImage(doc)) {
      revalidateMinistryPages(doc, req)
    }

    if (isBulletinPDF(doc)) {
      req.payload.logger.info(`Revalidating bulletin pages after PDF deletion: ${doc.filename}`)
      revalidatePath('/')
      revalidatePath('/bulletins')
    }
  }

  return doc
}
