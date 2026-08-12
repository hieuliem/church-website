import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react'

import { cn } from '@/utilities/ui'

export type PhotoCaptionTone = 'default' | 'muted' | 'inverse'

export type PhotoCaptionAlign = 'left' | 'center' | 'right'

export type PhotoCaptionProps<T extends ElementType = 'figcaption'> = {
  as?: T
  children?: ReactNode
  credit?: ReactNode
  location?: ReactNode
  tone?: PhotoCaptionTone
  align?: PhotoCaptionAlign
  uppercase?: boolean
  className?: string
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children' | 'className' | 'color'>

const toneStyles: Record<PhotoCaptionTone, string> = {
  default: 'text-foreground/70',
  muted: 'text-muted-foreground',
  inverse: 'text-white/75',
}

const alignStyles: Record<PhotoCaptionAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

export function PhotoCaption<T extends ElementType = 'figcaption'>({
  as,
  children,
  credit,
  location,
  tone = 'muted',
  align = 'left',
  uppercase = false,
  className,
  ...props
}: PhotoCaptionProps<T>) {
  const Component = as ?? 'figcaption'

  if (!children && !credit && !location) {
    return null
  }

  return (
    <Component
      className={cn(
        'text-xs leading-5',
        toneStyles[tone],
        alignStyles[align],
        uppercase ? 'font-medium uppercase tracking-[0.14em]' : 'font-normal',
        className,
      )}
      data-photo-caption
      {...props}
    >
      {children ? <span>{children}</span> : null}

      {location ? (
        <>
          {children ? <span aria-hidden="true"> · </span> : null}

          <span>{location}</span>
        </>
      ) : null}

      {credit ? (
        <>
          {children || location ? <span aria-hidden="true"> · </span> : null}

          <span>
            <span className="sr-only">Photo credit: </span>
            <span aria-hidden="true">Photo: </span>
            {credit}
          </span>
        </>
      ) : null}
    </Component>
  )
}
