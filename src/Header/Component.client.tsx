'use client'

import type { Header } from '@/payload-types'
import { ChurchLogo, siteIdentity } from '@/features/brand'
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
      className="sticky top-0 z-50 border-b border-border/70 bg-background/95 shadow-sm backdrop-blur-md"
      {...(headerTheme ? { 'data-theme': headerTheme } : {})}
    >
      <div className="container flex min-h-20 items-center justify-between gap-6 py-2">
        <Link
          href="/"
          aria-label={`${siteIdentity.nameUppercase} — Trang chủ`}
          className="flex items-center gap-3"
        >
          <ChurchLogo loading="eager" priority="high" />

          <div className="hidden sm:block">
            <div className="font-serif text-xl font-semibold tracking-wide text-primary lg:text-2xl">
              {siteIdentity.nameUppercase}
            </div>

            <div className="text-[0.65rem] font-medium uppercase tracking-[0.2em] text-muted-foreground lg:text-xs">
              {siteIdentity.englishName}
            </div>
          </div>
        </Link>

        <HeaderNav data={data} />
      </div>
    </header>
  )
}