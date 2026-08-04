import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react'

import { cn } from '@/utilities/ui'

export type EditorialHeadingSize = 'sm' | 'md' | 'lg' | 'xl' | 'display'

export type EditorialHeadingTone = 'default' | 'primary' | 'muted' | 'inverse'

export type EditorialHeadingAlign = 'left' | 'center' | 'right'

export type EditorialHeadingProps<T extends ElementType = 'h2'> = {
  as?: T
  children: ReactNode
  size?: EditorialHeadingSize
  tone?: EditorialHeadingTone
  align?: EditorialHeadingAlign
  balance?: boolean
  className?: string
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children' | 'className' | 'color'>

const sizeStyles: Record<EditorialHeadingSize, string> = {
  sm: 'text-2xl leading-tight sm:text-3xl',
  md: 'text-3xl leading-tight sm:text-4xl',
  lg: 'text-4xl leading-[1.08] sm:text-5xl',
  xl: 'text-4xl leading-[1.05] sm:text-5xl lg:text-6xl',
  display: 'text-5xl leading-[0.98] sm:text-6xl lg:text-7xl',
}

const toneStyles: Record<EditorialHeadingTone, string> = {
  default: 'text-foreground',
  primary: 'text-primary',
  muted: 'text-muted-foreground',
  inverse: 'text-white',
}

const alignStyles: Record<EditorialHeadingAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

export function EditorialHeading<T extends ElementType = 'h2'>({
  as,
  children,
  size = 'md',
  tone = 'default',
  align = 'left',
  balance = true,
  className,
  ...props
}: EditorialHeadingProps<T>) {
  const Component = as ?? 'h2'

  return (
    <Component
      className={cn(
        'font-serif font-semibold tracking-[-0.025em]',
        sizeStyles[size],
        toneStyles[tone],
        alignStyles[align],
        balance && 'text-balance',
        className,
      )}
      data-editorial-heading={size}
      {...props}
    >
      {children}
    </Component>
  )
}
