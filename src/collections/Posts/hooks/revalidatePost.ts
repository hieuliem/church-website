import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

import type { Post } from '../../../payload-types'

function revalidatePostArchives(post: Post) {
  revalidatePath('/')
  revalidatePath('/posts')

  post.categories?.forEach((category) => {
    if (typeof category === 'object' && category?.slug) {
      revalidatePath(`/posts/category/${category.slug}`)
    }
  })

  post.ministries?.forEach((ministry) => {
    if (typeof ministry === 'object' && ministry?.slug) {
      revalidatePath(`/ministries/${ministry.slug}`)
    }
  })
}

export const revalidatePost: CollectionAfterChangeHook<Post> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    if (doc._status === 'published') {
      const path = `/posts/${doc.slug}`

      payload.logger.info(`Revalidating post at path: ${path}`)

      revalidatePath(path)
      revalidatePostArchives(doc)
      revalidateTag('posts-sitemap', 'max')
    }

    // If the post was previously published, we need to revalidate the old path
    if (previousDoc._status === 'published' && doc._status !== 'published') {
      const oldPath = `/posts/${previousDoc.slug}`

      payload.logger.info(`Revalidating old post at path: ${oldPath}`)

      revalidatePath(oldPath)
      revalidatePostArchives(previousDoc)
      revalidateTag('posts-sitemap', 'max')
    }
  }
  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Post> = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) {
    const path = `/posts/${doc?.slug}`

    revalidatePath(path)
    revalidatePostArchives(doc)
    revalidateTag('posts-sitemap', 'max')
  }

  return doc
}
