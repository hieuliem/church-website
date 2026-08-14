'use client'

import type { Post } from '@/payload-types'

import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'
import useClickableCard from '@/utilities/useClickableCard'
import Link from 'next/link'
import React, { Fragment } from 'react'

export type CardPostData = Pick<Post, 'slug' | 'categories' | 'heroImage' | 'meta' | 'title'>

export const Card: React.FC<{
  alignItems?: 'center'
  className?: string
  doc?: CardPostData
  relationTo?: 'posts'
  showCategories?: boolean
  title?: string
}> = ({ className, doc, relationTo = 'posts', showCategories, title: titleFromProps }) => {
  const { cardRef, linkRef } = useClickableCard()

  const { slug, categories, heroImage, meta, title } = doc || {}
  const { description, image: metaImage } = meta || {}
  const cardImage =
    metaImage && typeof metaImage !== 'string'
      ? metaImage
      : heroImage && typeof heroImage !== 'string'
        ? heroImage
        : undefined

  const hasCategories = Array.isArray(categories) && categories.length > 0

  const titleToUse = titleFromProps || title
  const sanitizedDescription = description?.replace(/\s/g, ' ')
  const href = `/${relationTo}/${slug}`

  return (
    <article
      className={cn(
        'group overflow-hidden rounded-lg border border-border bg-card hover:cursor-pointer',
        className,
      )}
      ref={cardRef}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        {cardImage ? (
          <Media
            fill
            imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            pictureClassName="absolute inset-0"
            resource={cardImage}
            size="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-primary/10 via-muted to-primary/20"
          />
        )}
      </div>

      <div className="p-4">
        {showCategories && hasCategories && (
          <div className="mb-4 text-sm uppercase">
            {categories.map((category, index) => {
              if (typeof category !== 'object' || !category) {
                return null
              }

              const categoryTitle = category.title || 'Untitled category'

              const isLast = index === categories.length - 1

              return (
                <Fragment key={category.id ?? index}>
                  {category.slug ? (
                    <Link
                      className="underline decoration-primary/25 underline-offset-4 transition hover:text-primary hover:decoration-primary"
                      href={`/posts/category/${category.slug}`}
                    >
                      {categoryTitle}
                    </Link>
                  ) : (
                    categoryTitle
                  )}
                  {!isLast && <>, &nbsp;</>}
                </Fragment>
              )
            })}
          </div>
        )}

        {titleToUse && (
          <div className="prose">
            <h3>
              <Link className="not-prose" href={href} ref={linkRef}>
                {titleToUse}
              </Link>
            </h3>
          </div>
        )}

        {sanitizedDescription && (
          <div className="mt-2">
            <p>{sanitizedDescription}</p>
          </div>
        )}
      </div>
    </article>
  )
}
