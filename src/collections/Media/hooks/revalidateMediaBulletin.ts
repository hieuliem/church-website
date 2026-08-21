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
  // Invalidate the exact gallery page as well as every ministry detail page.
  // Using `layout` for `/ministries` can leave the page-level Full Route Cache
  // intact on Vercel after a new Media item is added to the hoi-doan folder.
  revalidatePath('/ministries')
  revalidatePath('/ministries/[slug]', 'page')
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
