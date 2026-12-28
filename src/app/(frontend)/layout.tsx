import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { Be_Vietnam_Pro, Playfair_Display } from 'next/font/google'
import { draftMode, headers } from 'next/headers'
import Script from 'next/script'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/Footer/Component'
import { CompactFooter } from '@/Footer/CompactFooter'
import { RouteAwareFooter } from '@/Footer/RouteAwareFooter'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { initThemeScript } from '@/providers/Theme/InitTheme'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { EventSplashGate } from '@/features/event-splash'
import {
  CloudflareWebAnalytics,
  resolveCloudflareAnalyticsToken,
} from '@/features/analytics/CloudflareWebAnalytics'

import './globals.css'
import { getServerSideURL } from '@/utilities/getURL'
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
  const [{ isEnabled }, requestHeaders] = await Promise.all([draftMode(), headers()])
  const forwardedHost = requestHeaders.get('x-forwarded-host')
  const host = (forwardedHost ?? requestHeaders.get('host') ?? 'localhost:3000')
    .split(',')[0]
    .trim()
  const hostname = host.replace(/:\d+$/, '').toLowerCase()
  const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1'
  const isParishHost = hostname === 'chungnhan.org' || hostname.endsWith('.chungnhan.org')
  const forwardedProtocol = requestHeaders.get('x-forwarded-proto')?.split(',')[0].trim()
  const siteURL = isLocalHost
    ? `${forwardedProtocol === 'https' ? 'https' : 'http'}://${host}`
    : isParishHost
      ? 'https://chungnhan.org'
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : getServerSideURL()
  const cloudflareAnalyticsToken = resolveCloudflareAnalyticsToken({
    rawToken: process.env.CLOUDFLARE_WEB_ANALYTICS_TOKEN,
    isDraftMode: isEnabled,
    isLocalHost,
  })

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
        <Providers siteURL={siteURL}>
          <EditorialAtmosphere />

          <AdminBar
            adminBarProps={{
              preview: isEnabled,
            }}
          />
          <EventSplashGate />

          <Header siteURL={siteURL} />
          {children}
          <RouteAwareFooter compact={<CompactFooter />} full={<Footer siteURL={siteURL} />} />
        </Providers>
        <CloudflareWebAnalytics token={cloudflareAnalyticsToken} />
      </body>
    </html>
  )
}

export const revalidate = 0

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  metadataBase: new URL(getServerSideURL()),
  openGraph: mergeOpenGraph(),
  twitter: {
    card: 'summary_large_image',
  },
}
