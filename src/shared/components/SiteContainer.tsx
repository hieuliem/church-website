import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '@/utilities/ui'

type SiteContainerProps = ComponentPropsWithoutRef<'div'> & {
  children: ReactNode
}

export function SiteContainer({
  children,
  className,
  ...props
}: SiteContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
