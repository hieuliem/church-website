import type { HTMLAttributes } from 'react'

import { cn } from '@/utilities/ui'

export type SceneTransitionVariant = 'light-to-dark' | 'dark-to-light' | 'quiet'

export type SceneTransitionSize = 'sm' | 'md' | 'lg'

export type SceneTransitionProps = HTMLAttributes<HTMLDivElement> & {
  variant?: SceneTransitionVariant
  size?: SceneTransitionSize
  glow?: boolean
}

const sizeStyles: Record<SceneTransitionSize, string> = {
  sm: 'h-16 sm:h-20',
  md: 'h-24 sm:h-32 lg:h-40',
  lg: 'h-32 sm:h-40 lg:h-52',
}

const variantStyles: Record<SceneTransitionVariant, string> = {
  'light-to-dark': 'bg-gradient-to-b from-background via-neutral-900 to-neutral-950',

  'dark-to-light': 'bg-gradient-to-b from-neutral-950 via-neutral-900 to-background',

  quiet: 'bg-gradient-to-b from-background via-muted/30 to-background',
}

export function SceneTransition({
  variant = 'quiet',
  size = 'md',
  glow = false,
  className,
  ...props
}: SceneTransitionProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none relative isolate overflow-hidden',
        sizeStyles[size],
        variantStyles[variant],
        className,
      )}
      data-scene-transition={variant}
      {...props}
    >
      {glow ? (
        <>
          <div className="absolute inset-x-0 top-1/2 h-24 -translate-y-1/2 bg-accent/[0.08] blur-3xl" />

          <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/30 blur-sm" />
        </>
      ) : null}
    </div>
  )
}
