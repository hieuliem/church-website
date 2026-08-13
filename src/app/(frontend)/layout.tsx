import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/Footer/Component'
import { CompactFooter } from '@/Footer/CompactFooter'
import { RouteAwareFooter } from '@/Footer/RouteAwareFooter'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { initThemeScript } from '@/providers/Theme/InitTheme'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { draftMode } from 'next/headers'

import { EventSplashGate } from '@/features/event-splash'

import './globals.css'
import { getServerSideURL } from '@/utilities/getURL'
import Script from 'next/script'
import { EditorialAtmosphere } from '@/features/editorial-atmosphere'
import { SITE_DESCRIPTION, SITE_TITLE } from '@/utilities/siteMetadata'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()

  return (
    <html className={cn(GeistSans.variable, GeistMono.variable)} lang="en" suppressHydrationWarning>
      <head>
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
        <Script
          id="theme-initializer"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: initThemeScript,
          }}
        />
      </head>
      <body>
        <Providers>
          <EditorialAtmosphere />

          <AdminBar
            adminBarProps={{
              preview: isEnabled,
            }}
          />
          <EventSplashGate />

          <Header />
          {children}
          <RouteAwareFooter compact={<CompactFooter />} full={<Footer />} />
        </Providers>
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  metadataBase: new URL(getServerSideURL()),
  openGraph: mergeOpenGraph(),
  twitter: {
    card: 'summary_large_image',
  },
}
