import React from 'react'

import { HeaderThemeProvider } from './HeaderTheme'
import { SiteOriginProvider } from './SiteOrigin'
import { ThemeProvider } from './Theme'

export const Providers: React.FC<{
  children: React.ReactNode
  siteURL: string
}> = ({ children, siteURL }) => {
  return (
    <SiteOriginProvider siteURL={siteURL}>
      <ThemeProvider>
        <HeaderThemeProvider>{children}</HeaderThemeProvider>
      </ThemeProvider>
    </SiteOriginProvider>
  )
}
