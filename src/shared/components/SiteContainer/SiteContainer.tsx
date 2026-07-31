import type { ComponentPropsWithoutRef } from 'react'

type SiteContainerProps =
    ComponentPropsWithoutRef<'div'>

export function SiteContainer({
    className = '',
    ...props
}: SiteContainerProps) {
    return (
        <div
            className={[
                'mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8',
                className,
            ].join(' ')}
            {...props}
        />
    )
}