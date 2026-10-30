'use client'

import { Menu, SearchIcon, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useState } from 'react'

import { currentHostHref } from '@/utilities/currentHostHref'
import type { Header as HeaderType } from '@/payload-types'

type HeaderNavItem = NonNullable<HeaderType['navItems']>[number]
type HeaderLink = HeaderNavItem['link']

const defaultNavItems: HeaderNavItem[] = [
  {
    link: {
      type: 'custom',
      label: 'Reflections',
      url: '/posts',
    },
  },
  {
    link: {
      type: 'custom',
      label: 'Bulletins',
      url: '/bulletins',
    },
  },
  {
    link: {
      type: 'custom',
      label: 'Livestream',
      url: '/livestream',
    },
  },
  {
    link: {
      type: 'custom',
      label: 'Ministries',
      url: '/ministries',
    },
  },
  {
    link: {
      type: 'custom',
      label: 'Our Pastor',
      url: '/about/pastor',
    },
  },
  {
    link: {
      type: 'custom',
      label: 'Contact',
      url: '/contact',
    },
  },
]

function getLinkHref(link: HeaderLink): string | null {
  if (
    link.type === 'reference' &&
    link.reference &&
    typeof link.reference.value === 'object' &&
    link.reference.value.slug
  ) {
    return `${link.reference.relationTo === 'posts' ? '/posts' : ''}/${link.reference.value.slug}`
  }

  return link.url ?? null
}

function isCurrentPath(pathname: string, href: string): boolean {
  if (href === '/') {
    return pathname === '/'
  }

  return pathname === href || pathname.startsWith(`${href}/`)
}

type PrimaryLinkProps = {
  item: HeaderNavItem
  mobile?: boolean
  onNavigate?: () => void
  pathname: string
  siteURL: string
}

function PrimaryLink({ item, mobile = false, onNavigate, pathname, siteURL }: PrimaryLinkProps) {
  const href = getLinkHref(item.link)

  if (!href) {
    return null
  }

  const active = isCurrentPath(pathname, href)
  const destination = currentHostHref(href, siteURL)

  return (
    <Link
      href={destination}
      aria-current={active ? 'page' : undefined}
      className={
        mobile
          ? [
              'flex min-h-12 items-center border-b border-white/[0.08] px-6 py-3 font-serif text-lg transition-colors last:border-b-0',
              active
                ? 'bg-white/[0.08] text-accent'
                : 'text-white/80 hover:bg-white/[0.05] hover:text-white',
            ].join(' ')
          : [
              'relative py-3 text-[11px] font-medium tracking-[0.04em] transition-colors duration-300 lg:text-[12px]',
              active ? 'text-white' : 'text-white/70 hover:text-white',
            ].join(' ')
      }
      rel={item.link.newTab ? 'noopener noreferrer' : undefined}
      target={item.link.newTab ? '_blank' : undefined}
      onClick={onNavigate}
    >
      {item.link.label}

      {!mobile && active ? (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-1 h-px rounded-full bg-accent"
        />
      ) : null}
    </Link>
  )
}

export const HeaderNav: React.FC<{
  data: HeaderType
  siteURL: string
}> = ({ data, siteURL }) => {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const navItems = data?.navItems?.length ? data.navItems : defaultNavItems

  useEffect(() => {
    if (!isOpen) {
      return
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => window.removeEventListener('keydown', handleEscape)
  }, [isOpen])

  return (
    <nav aria-label="Primary navigation" className="flex items-center gap-1 sm:gap-2">
      <div className="hidden items-center gap-3 md:flex lg:gap-5">
        {navItems.map((item, index) => (
          <PrimaryLink
            item={item}
            key={item.id ?? `${item.link.label}-${index}`}
            pathname={pathname}
            siteURL={siteURL}
          />
        ))}
      </div>

      <Link
        href={currentHostHref('/search', siteURL)}
        aria-label="Search"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/75 transition-colors duration-300 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
      >
        <SearchIcon aria-hidden="true" className="h-4 w-4" strokeWidth={1.7} />
      </Link>

      <button
        type="button"
        aria-controls="mobile-primary-navigation"
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 md:hidden"
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? (
          <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.7} />
        ) : (
          <Menu aria-hidden="true" className="h-4 w-4" strokeWidth={1.7} />
        )}
      </button>

      {isOpen ? (
        <div
          id="mobile-primary-navigation"
          className="absolute inset-x-0 top-full border-y border-white/[0.08] bg-neutral-950/95 shadow-2xl backdrop-blur-xl md:hidden"
        >
          <div className="mx-auto max-w-7xl py-2">
            {navItems.map((item, index) => (
              <PrimaryLink
                item={item}
                key={item.id ?? `${item.link.label}-${index}`}
                mobile
                pathname={pathname}
                siteURL={siteURL}
                onNavigate={() => setIsOpen(false)}
              />
            ))}
          </div>
        </div>
      ) : null}
    </nav>
  )
}
