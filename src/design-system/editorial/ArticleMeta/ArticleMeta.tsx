import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '@/utilities/ui'

export type ArticleMetaItem = {
  label: ReactNode
  key?: string
}

export type ArticleMetaTone = 'default' | 'muted' | 'inverse'

export type ArticleMetaProps = HTMLAttributes<HTMLDivElement> & {
  date?: ReactNode
  readingTime?: ReactNode
  author?: ReactNode
  items?: ArticleMetaItem[]
  tone?: ArticleMetaTone
  separator?: 'dot' | 'line'
}

const toneStyles: Record<ArticleMetaTone, string> = {
  default: 'text-foreground/70',
  muted: 'text-muted-foreground',
  inverse: 'text-white/75',
}

export function ArticleMeta({
  date,
  readingTime,
  author,
  items = [],
  tone = 'muted',
  separator = 'dot',
  className,
  ...props
}: ArticleMetaProps) {
  const metaItems: ArticleMetaItem[] = [
    ...(date ? [{ key: 'date', label: date }] : []),
    ...(readingTime ? [{ key: 'reading-time', label: readingTime }] : []),
    ...(author ? [{ key: 'author', label: author }] : []),
    ...items,
  ]

  if (metaItems.length === 0) {
    return null
  }

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em]',
        toneStyles[tone],
        className,
      )}
      data-article-meta
      {...props}
    >
      {metaItems.map((item, index) => (
        <span key={item.key ?? `${index}`} className="flex items-center gap-3">
          {index > 0 ? (
            separator === 'dot' ? (
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-accent" />
            ) : (
              <span aria-hidden="true" className="h-px w-4 bg-accent" />
            )
          ) : null}

          <span>{item.label}</span>
        </span>
      ))}
    </div>
  )
}
