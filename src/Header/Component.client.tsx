'use client'

import { siteIdentity } from '@/features/brand'
import type { Header } from '@/payload-types'
import { useHeaderTheme } from '@/providers/HeaderTheme'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect } from 'react'

import { HeaderNav } from './Nav'

interface HeaderClientProps {
  data: Header
}

export const HeaderClient: React.FC<HeaderClientProps> = ({ data }) => {
  const { headerTheme, setHeaderTheme } = useHeaderTheme()

  const pathname = usePathname()

  useEffect(() => {
    setHeaderTheme(null)
  }, [pathname, setHeaderTheme])

  return (
    <header
      className="sticky top-0 z-50 -mb-10 border-b border-white/[0.08] bg-neutral-950/25 text-white backdrop-blur-xl backdrop-saturate-150"
      data-editorial-header
      {...(headerTheme ? { 'data-theme': headerTheme } : {})}
    >
      <div className="mx-auto flex h-10 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label={`${siteIdentity.nameUppercase} — Trang chủ`}
          className="inline-flex shrink-0 items-center"
        >
          <span className="font-serif text-[11px] font-semibold tracking-[0.22em] text-white/90 transition-colors duration-300 hover:text-white sm:text-xs">
            {siteIdentity.nameUppercase}
          </span>
        </Link>

        <HeaderNav data={data} />
      </div>
    </header>
  )
}
