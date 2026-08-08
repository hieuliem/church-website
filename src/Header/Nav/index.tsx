'use client'

import { SearchIcon } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { CMSLink } from '@/components/Link'
import type { Header as HeaderType } from '@/payload-types'

export const HeaderNav: React.FC<{
  data: HeaderType
}> = ({ data }) => {
  const navItems = data?.navItems || []

  return (
    <nav aria-label="Primary navigation" className="flex items-center gap-4 sm:gap-5">
      <div className="hidden items-center gap-4 md:flex lg:gap-5">
        {navItems.map(({ link }, index) => (
          <CMSLink
            key={index}
            {...link}
            appearance="link"
            className="text-[12px] font-medium tracking-[0.04em] text-white/75 transition-colors duration-300 hover:text-white"
          />
        ))}
      </div>

      <Link
        href="/search"
        aria-label="Search"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/75 transition-colors duration-300 hover:bg-white/[0.08] hover:text-white"
      >
        <SearchIcon aria-hidden="true" className="h-4 w-4" strokeWidth={1.7} />
      </Link>
    </nav>
  )
}
