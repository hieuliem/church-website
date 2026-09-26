'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

export type RouteAwareFooterProps = {
  compact: ReactNode
  full: ReactNode
}

export function RouteAwareFooter({ compact, full }: RouteAwareFooterProps) {
  const pathname = usePathname()
  const isMinistryGroupPage = /^\/(?:ministries|ministry-sites)\/[^/]+\/?$/.test(pathname)

  return isMinistryGroupPage ? compact : full
}
