import type { HTMLAttributes } from 'react'

import { cn } from '@/utilities/ui'

export type SectionDividerVariant = 'editorial' | 'quiet' | 'liturgical' | 'celebration'

export type SectionDividerWidth = 'sm' | 'md' | 'lg' | 'full'

export type SectionDividerAlign = 'left' | 'center' | 'right'

export type SectionDividerProps = HTMLAttributes<HTMLDivElement> & {
  variant?: SectionDividerVariant
  width?: SectionDividerWidth
  align?: SectionDividerAlign
  ornament?: boolean
}

const widthStyles: Record<SectionDividerWidth, string> = {
  sm: 'w-12',
  md: 'w-20',
  lg: 'w-28',
  full: 'w-full',
}

const alignmentStyles: Record<SectionDividerAlign, string> = {
  left: 'mr-auto',
  center: 'mx-auto',
  right: 'ml-auto',
}

const variantStyles: Record<
  SectionDividerVariant,
  {
    line: string
    ornament: string
  }
> = {
  editorial: {
    line: 'bg-accent',
    ornament: 'bg-accent',
  },

  quiet: {
    line: 'bg-border',
    ornament: 'bg-muted-foreground/50',
  },

  liturgical: {
    line: 'bg-primary',
    ornament: 'bg-primary',
  },

  celebration: {
    line: 'bg-accent',
    ornament: 'bg-accent shadow-sm',
  },
}

export function SectionDivider({
  variant = 'editorial',
  width = 'md',
  align = 'left',
  ornament = false,
  className,
  ...props
}: SectionDividerProps) {
  const styles = variantStyles[variant]

  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex items-center gap-3',
        alignmentStyles[align],
        widthStyles[width],
        className,
      )}
      data-section-divider={variant}
      {...props}
    >
      <span className={cn('h-px flex-1', styles.line)} />

      {ornament ? <span className={cn('h-1.5 w-1.5 shrink-0 rotate-45', styles.ornament)} /> : null}
    </div>
  )
}
