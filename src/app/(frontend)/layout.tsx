import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { Be_Vietnam_Pro, Playfair_Display } from 'next/font/google'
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
import { connection } from 'next/server'

import { EventSplashGate } from '@/features/event-splash'

import './globals.css'
import { getServerSideURL } from '@/utilities/getURL'
import Script from 'next/script'
import { EditorialAtmosphere } from '@/features/editorial-atmosphere'
import { SITE_DESCRIPTION, SITE_TITLE } from '@/utilities/siteMetadata'

const beVietnamPro = Be_Vietnam_Pro({
  display: 'swap',
  subsets: ['latin', 'vietnamese'],
  variable: '--font-be-vietnam-pro',
  weight: ['400', '500', '600', '700'],
})

const playfairDisplay = Playfair_Display({
  display: 'swap',
  style: ['normal', 'italic'],
  subsets: ['latin', 'vietnamese'],
  variable: '--font-playfair-display',
})

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  if (process.env.SKIP_PAYLOAD_BUILD_PRERENDER === '1') {
    await connection()
  }

  const { isEnabled } = await draftMode()

  return (
    <html
      className={cn(beVietnamPro.variable, playfairDisplay.variable, GeistMono.variable)}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
        <link href="/favicon-96x96.png" rel="icon" sizes="96x96" type="image/png" />
        <link href="/apple-touch-icon.png" rel="apple-touch-icon" sizes="180x180" />
        <link href="/site.webmanifest" rel="manifest" />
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
