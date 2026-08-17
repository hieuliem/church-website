import 'server-only'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import { safeLoad } from '@/lib/safe-loader'

export type PostsPageContent = {
  description: string
  eyebrow: string
  heading: string
}

export const POSTS_PAGE_DEFAULTS: PostsPageContent = {
  eyebrow: 'Parish Journal',
  heading: 'Reflections & Stories',
  description: 'Reflections, parish news, and stories of faith from the CHỨNG NHÂN community.',
}

export const getPostsPageContent = cache(async (): Promise<PostsPageContent> => {
  const content = await safeLoad(async () => {
    const payload = await getPayload({ config: configPromise })

    return payload.findGlobal({
      slug: 'posts-page',
    })
  }, 'PostsPageContent')

  if (!content) {
    return POSTS_PAGE_DEFAULTS
  }

  return {
    eyebrow: content.eyebrow?.trim() ?? '',
    heading: content.heading?.trim() || POSTS_PAGE_DEFAULTS.heading,
    description: content.description?.trim() ?? '',
  }
})
