import { findPublicContent } from '@/utilities/findPublicContent'
import type { Metadata } from 'next'

import { RelatedPosts } from '@/blocks/RelatedPosts/Component'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import React, { cache } from 'react'
import RichText from '@/components/RichText'

import type { Post } from '@/payload-types'

import { PostHero } from '@/heros/PostHero'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { shouldSkipPayloadStaticParams } from '@/utilities/shouldSkipPayloadStaticParams'

export async function generateStaticParams() {
  if (shouldSkipPayloadStaticParams()) return []

  const payload = await getPayload({ config: configPromise })
  const posts = await payload.find({
    collection: 'posts',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  const params = posts.docs.map(({ slug }) => {
    return { slug }
  })

  return params
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Post({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = '/posts/' + decodedSlug
  const post = await queryPostBySlug({ slug: decodedSlug })

  if (!post) return <PayloadRedirects url={url} />

  const navigation = await queryPostNavigation(post)

  return (
    <article className="pt-16 pb-16">
      <PageClient />

      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <PostHero post={post} />

      <div className="flex flex-col items-center gap-4 pt-8">
        <div className="container">
          <RichText
            className="article-richtext mx-auto max-w-[48rem]"
            data={post.content}
            enableGutter={false}
          />
          {post.relatedPosts && post.relatedPosts.length > 0 && (
            <RelatedPosts
              className="mt-12 max-w-[52rem] lg:grid lg:grid-cols-subgrid col-start-1 col-span-3 grid-rows-[2fr]"
              docs={post.relatedPosts.filter((post) => typeof post === 'object')}
            />
          )}

          <nav
            aria-label="Article navigation"
            className="mx-auto mt-14 grid max-w-[52rem] gap-4 border-t border-border pt-8 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-stretch"
          >
            {navigation.previous?.slug ? (
              <Link
                href={`/posts/${navigation.previous.slug}`}
                className="group rounded-2xl border border-border/80 bg-card p-5 text-left transition hover:border-primary/25 hover:bg-primary/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-primary/70">
                  ← Previous Story
                </span>
                <span className="mt-2 block text-pretty font-serif text-lg font-semibold leading-snug text-foreground group-hover:text-primary">
                  {navigation.previous.title}
                </span>
              </Link>
            ) : (
              <span aria-hidden="true" className="hidden sm:block" />
            )}

            <Link
              href="/posts"
              className="inline-flex min-h-12 items-center justify-center self-center rounded-full border border-primary/20 px-6 py-3 text-sm font-bold uppercase tracking-[0.12em] text-primary transition hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              All Stories
            </Link>

            {navigation.next?.slug ? (
              <Link
                href={`/posts/${navigation.next.slug}`}
                className="group rounded-2xl border border-border/80 bg-card p-5 text-right transition hover:border-primary/25 hover:bg-primary/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-primary/70">
                  Next Story →
                </span>
                <span className="mt-2 block text-pretty font-serif text-lg font-semibold leading-snug text-foreground group-hover:text-primary">
                  {navigation.next.title}
                </span>
              </Link>
            ) : (
              <span aria-hidden="true" className="hidden sm:block" />
            )}
          </nav>
        </div>
      </div>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const post = await queryPostBySlug({ slug: decodedSlug })

  return generateMeta({ doc: post })
}

const queryPostBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()
  if (!draft) {
    const result = await findPublicContent({
      collection: 'posts',
      limit: 1,
      pagination: false,
      where: { slug: { equals: slug } },
    })
    return result.docs[0] ?? null
  }

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'posts',
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})

const queryPostNavigation = cache(async (post: Post) => {
  if (!post.publishedAt) {
    return { previous: null, next: null }
  }

  const [previousResult, nextResult] = await Promise.all([
    findPublicContent({
      collection: 'posts',
      depth: 0,
      limit: 1,
      pagination: false,
      sort: '-publishedAt',
      select: {
        title: true,
        slug: true,
      },
      where: {
        publishedAt: {
          less_than: post.publishedAt,
        },
      },
    }),
    findPublicContent({
      collection: 'posts',
      depth: 0,
      limit: 1,
      pagination: false,
      sort: 'publishedAt',
      select: {
        title: true,
        slug: true,
      },
      where: {
        publishedAt: {
          greater_than: post.publishedAt,
        },
      },
    }),
  ])

  return {
    previous: previousResult.docs[0] ?? null,
    next: nextResult.docs[0] ?? null,
  }
})
