import type { GlobalAfterChangeHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

export const revalidatePostsPage: GlobalAfterChangeHook = ({ doc, req: { payload, context } }) => {
  if (!context.disableRevalidate) {
    payload.logger.info('Revalidating posts page')
    revalidateTag('global_posts-page', 'max')
    revalidatePath('/posts', 'layout')
  }

  return doc
}
