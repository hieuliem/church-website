import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react'

import { cn } from '@/utilities/ui'

export type EditorialEyebrowTone = 'primary' | 'muted' | 'accent' | 'inverse'

export type EditorialEyebrowAlign = 'left' | 'center' | 'right'

export type EditorialEyebrowProps<T extends ElementType = 'p'> = {
  as?: T
  children: ReactNode
  tone?: EditorialEyebrowTone
  align?: EditorialEyebrowAlign
  className?: string
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children' | 'className' | 'color'>

const toneStyles: Record<EditorialEyebrowTone, string> = {
  primary: 'text-primary',
  muted: 'text-muted-foreground',
  accent: 'text-accent-foreground',
  inverse: 'text-white/90',
}

const alignStyles: Record<EditorialEyebrowAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

export function EditorialEyebrow<T extends ElementType = 'p'>({
  as,
  children,
  tone = 'primary',
  align = 'left',
  className,
  ...props
}: EditorialEyebrowProps<T>) {
  const Component = as ?? 'p'

  return (
    <Component
      className={cn(
        'text-xs font-semibold uppercase tracking-[0.2em]',
        toneStyles[tone],
        alignStyles[align],
        className,
      )}
      data-editorial-eyebrow
      {...props}
    >
      {children}
    </Component>
  )
}
