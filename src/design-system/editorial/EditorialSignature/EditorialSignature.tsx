import type { ElementType, HTMLAttributes } from 'react'
import { SectionDivider, SectionDividerWidth } from '../SectionDivider'
import { cn } from '@/utilities/ui'

export type EditorialSignatureVariant = 'default' | 'minimal' | 'reflection' | 'featured'

export type EditorialSignatureProps = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  title?: string
  subtitle?: string
  variant?: EditorialSignatureVariant
  as?: ElementType
}

const dividerWidth = {
  default: 'md',
  minimal: 'sm',
  reflection: 'md',
  featured: 'lg',
} satisfies Record<EditorialSignatureVariant, SectionDividerWidth>

const variantStyles: Record<
  EditorialSignatureVariant,
  {
    wrapper: string
    title: string
    divider: string
    subtitle: string
  }
> = {
  default: {
    wrapper: '',
    title: 'font-serif text-base font-semibold uppercase tracking-[0.28em] text-primary sm:text-lg',
    divider: 'mt-3 w-20',
    subtitle: 'mt-4 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground',
  },

  minimal: {
    wrapper: '',
    title: 'font-serif text-sm font-semibold uppercase tracking-[0.24em] text-primary',
    divider: 'mt-2 w-14',
    subtitle: 'mt-3 text-xs font-medium tracking-[0.12em] text-muted-foreground',
  },

  reflection: {
    wrapper: '',
    title: 'font-serif text-base font-semibold uppercase tracking-[0.3em] text-primary sm:text-lg',
    divider: 'mt-4 w-20',
    subtitle: 'mt-4 font-serif text-sm italic leading-6 text-muted-foreground',
  },

  featured: {
    wrapper: '',
    title: 'font-serif text-lg font-semibold uppercase tracking-[0.32em] text-primary sm:text-xl',
    divider: 'mt-4 w-24',
    subtitle: 'mt-5 text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground',
  },
}

export function EditorialSignature({
  title = 'CHỨNG NHÂN',
  subtitle,
  variant = 'default',
  as: Component = 'div',
  className,
  ...props
}: EditorialSignatureProps) {
  const styles = variantStyles[variant]

  return (
    <Component
      className={cn(styles.wrapper, className)}
      data-editorial-signature={variant}
      {...props}
    >
      <p className={styles.title}>{title}</p>

      <SectionDivider
        className={styles.divider}
        variant="editorial"
        width={dividerWidth[variant]}
      />

      {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
    </Component>
  )
}
