import { siteIdentity } from '@/features/brand'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { cn } from '@/utilities/ui'

export type CopyrightBarProps = {
  className?: string
}

export function CopyrightBar({ className }: CopyrightBarProps) {
  const year = new Date().getFullYear()

  return (
    <div
      className={cn(
        'flex flex-col gap-5 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <p>
        © {year} {siteIdentity.englishName}. All rights reserved.
      </p>

      <div className="flex items-center gap-4">
        <span className="hidden sm:inline">{siteIdentity.fullVietnameseName}</span>

        <ThemeSelector />
      </div>
    </div>
  )
}
