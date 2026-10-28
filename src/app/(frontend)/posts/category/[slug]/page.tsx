import { findPublicContent } from '@/utilities/findPublicContent'
import type { Metadata } from 'next'

import { CollectionArchive } from '@/components/CollectionArchive'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'

import PageClient from '../../page.client'
import { shouldSkipPayloadStaticParams } from '@/utilities/shouldSkipPayloadStaticParams'

export const revalidate = 600

type Args = {
  params: Promise<{
    slug: string
  }>
}

export default async function CategoryArchive({ params: paramsPromise }: Args) {
  const { slug } = await paramsPromise

  const categories = await findPublicContent({
    collection: 'categories',
    limit: 1,
    pagination: false,
    where: {
      slug: {
        equals: decodeURIComponent(slug),
      },
    },
  })

  const category = categories.docs[0]

  if (!category) notFound()

  const posts = await findPublicContent({
    collection: 'posts',
    depth: 1,
    limit: 100,
    pagination: false,
    sort: '-publishedAt',
    where: {
      categories: {
        contains: category.id,
      },
    },
  })

  return (
    <main className="pb-24 pt-28">
      <PageClient />
      <header className="container mb-12">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Topic</p>
        <h1 className="mt-3 text-balance font-serif text-4xl font-semibold leading-tight tracking-[-0.025em] text-foreground sm:text-5xl">
          {category.title}
        </h1>
        <p className="mt-4 text-muted-foreground">
          {posts.totalDocs === 1
            ? 'One reflection in this collection.'
            : `${posts.totalDocs} reflections in this collection.`}
        </p>
        <Link
          className="mt-6 inline-flex text-sm font-semibold text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
          href="/posts"
        >
          ← All Stories
        </Link>
      </header>

      {posts.docs.length > 0 ? (
        <CollectionArchive posts={posts.docs} />
      ) : (
        <p className="container text-muted-foreground">No published stories are tagged yet.</p>
      )}
    </main>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug } = await paramsPromise
  const categories = await findPublicContent({
    collection: 'categories',
    limit: 1,
    pagination: false,
    select: {
      title: true,
    },
    where: {
      slug: {
        equals: decodeURIComponent(slug),
      },
    },
  })
  const category = categories.docs[0]

  return {
    title: category ? `${category.title} | Reflections & Stories` : 'Stories by Topic',
  }
}

export async function generateStaticParams() {
  if (shouldSkipPayloadStaticParams()) return []

  const categories = await findPublicContent({
    collection: 'categories',
    limit: 100,
    pagination: false,
    select: {
      slug: true,
    },
  })

  return categories.docs.map(({ slug }) => ({ slug }))
}
