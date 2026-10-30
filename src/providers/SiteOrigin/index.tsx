'use client'

import { createContext, useContext, type ReactNode } from 'react'

const SiteOriginContext = createContext('https://chungnhan.org')

export function SiteOriginProvider({
  children,
  siteURL,
}: {
  children: ReactNode
  siteURL: string
}) {
  return <SiteOriginContext value={siteURL}>{children}</SiteOriginContext>
}

export function useSiteOrigin() {
  return useContext(SiteOriginContext)
}
