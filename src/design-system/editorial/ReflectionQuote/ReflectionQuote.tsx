import type { BlockquoteHTMLAttributes, ReactNode } from 'react'

import { cn } from '@/utilities/ui'

import { EditorialSignature } from '../EditorialSignature'
import { SectionDivider } from '../SectionDivider'

export type ReflectionQuoteAlign = 'left' | 'center'

export type ReflectionQuoteSize = 'sm' | 'md' | 'lg'

export type ReflectionQuoteProps = BlockquoteHTMLAttributes<HTMLQuoteElement> & {
  children: ReactNode
  attribution?: ReactNode
  label?: ReactNode
  align?: ReflectionQuoteAlign
  size?: ReflectionQuoteSize
  signature?: boolean
}

const alignmentStyles: Record<
  ReflectionQuoteAlign,
  {
    wrapper: string
    body: string
    divider: 'left' | 'center'
  }
> = {
  left: {
    wrapper: '',
    body: 'text-left',
    divider: 'left',
  },
  center: {
    wrapper: 'mx-auto',
    body: 'text-center',
    divider: 'center',
  },
}

const sizeStyles: Record<ReflectionQuoteSize, string> = {
  sm: 'text-xl leading-[1.5] sm:text-2xl',
  md: 'text-2xl leading-[1.45] sm:text-3xl',
  lg: 'text-3xl leading-[1.4] sm:text-4xl',
}

export function ReflectionQuote({
  children,
  attribution,
  label,
  align = 'center',
  size = 'md',
  signature = true,
  className,
  ...props
}: ReflectionQuoteProps) {
  const styles = alignmentStyles[align]

  return (
    <blockquote
      className={cn('group/quote relative max-w-2xl', styles.wrapper, className)}
      data-reflection-quote
      {...props}
    >
      {signature ? (
        <EditorialSignature variant="reflection" />
      ) : label ? (
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{label}</p>
      ) : null}

      <div className={cn('mt-8', styles.body)}>
        <div
          aria-hidden="true"
          className="font-serif text-7xl leading-none text-accent/30 transition-colors duration-500 motion-reduce:transition-none group-hover/quote:text-accent/45"
        >
          ❝
        </div>

        <p className={cn('mt-4 text-pretty font-serif italic text-foreground', sizeStyles[size])}>
          {children}
        </p>

        {attribution ? (
          <footer className="mt-5 text-sm font-medium text-muted-foreground">{attribution}</footer>
        ) : null}
      </div>

      <SectionDivider
        align={styles.divider}
        className="mt-8 origin-center transition-transform duration-500 motion-reduce:transition-none group-hover/quote:scale-x-125"
      />
    </blockquote>
  )
}
