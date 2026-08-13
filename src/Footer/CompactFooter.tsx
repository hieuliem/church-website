import { CopyrightBar } from './CopyrightBar'

export function CompactFooter() {
  return (
    <footer className="bg-neutral-950 px-6 pb-8 text-white sm:px-8 lg:px-10" data-compact-footer>
      <CopyrightBar className="mx-auto max-w-7xl" />
    </footer>
  )
}
