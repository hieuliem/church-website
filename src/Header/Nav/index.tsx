'use client'

import React from 'react'
import Link from 'next/link'
import { SearchIcon } from 'lucide-react'

import type { Header as HeaderType } from '@/payload-types'
import { CMSLink } from '@/components/Link'

export const HeaderNav: React.FC<{ data: HeaderType }> = ({ data }) => {
  const navItems = data?.navItems || []

  return (
    <nav
      aria-label="Primary navigation"
      className="flex items-center gap-2 md:gap-5"
    >
      <div className="hidden items-center gap-4 md:flex lg:gap-6">
        {navItems.map(({ link }, index) => (
          <CMSLink
            key={index}
            {...link}
            appearance="link"
            className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary"
          />
        ))}
      </div>

      <Link
        href="/search"
        aria-label="Search"
        className="inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-muted"
      >
        <SearchIcon className="h-5 w-5 text-primary" />
      </Link>
    </nav>
  )
}