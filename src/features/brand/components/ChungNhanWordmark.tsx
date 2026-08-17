import { cn } from '@/utilities/ui'

type ChungNhanWordmarkProps = {
  className?: string
}

export function ChungNhanWordmark({ className }: ChungNhanWordmarkProps) {
  return (
    <span
      aria-label="Chứng Nhân dot org"
      className={cn('inline-flex items-baseline whitespace-nowrap leading-none', className)}
      role="img"
    >
      <span
        aria-hidden="true"
        className="font-serif text-base font-bold tracking-[-0.055em] text-[#ed1c24] [text-shadow:1px_1px_0_rgba(255,255,255,0.92),2px_2px_0_rgba(0,0,0,0.42)] sm:text-lg"
      >
        Chứng Nhân
      </span>
      <span
        aria-hidden="true"
        className="ml-1 font-serif text-[9px] font-bold tracking-[-0.035em] text-white/90 [text-shadow:1px_1px_0_rgba(0,0,0,0.55)] sm:text-[10px]"
      >
        .org
      </span>
    </span>
  )
}
