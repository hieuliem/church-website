import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { PayloadImage } from '@/components/Media/PayloadImage'
import type { Media } from '@/payload-types'
import { getResponsiveMedia } from '@/utilities/getResponsiveMedia'

const media = {
  id: 1,
  url: '/api/media/file/original.jpg',
  width: 2400,
  height: 1600,
  updatedAt: '2026-09-09T12:00:00.000Z',
  sizes: {
    thumbnail: { url: '/api/media/file/thumb.webp', width: 300, height: 200 },
    small: { url: '/api/media/file/small.webp', width: 600, height: 400 },
    large: { url: '/api/media/file/large.webp', width: 1400, height: 933 },
    square: { url: '/api/media/file/square.webp', width: 500, height: 500 },
    og: { url: '/api/media/file/og.webp', width: 1200, height: 630 },
  },
} as Media

describe('direct responsive media', () => {
  it('uses actual generated widths and excludes alternate crops', () => {
    const result = getResponsiveMedia(media)
    expect(result.src).toContain('/large.webp?')
    expect(result.width).toBe(1400)
    expect(result.height).toBe(933)
    expect(result.srcSet).toMatch(/300w, .*600w, .*1400w$/)
    expect(result.srcSet).not.toMatch(/square|og.webp|original/)
  })

  it('falls back to the original when an older upload has no variants', () => {
    const result = getResponsiveMedia({ ...media, sizes: undefined })
    expect(result.src).toContain('/original.jpg?')
    expect(result.width).toBe(2400)
    expect(result.srcSet).toBeUndefined()
  })

  it('refreshes both the fallback and responsive URLs after replacement', () => {
    const before = getResponsiveMedia(media)
    const after = getResponsiveMedia({ ...media, updatedAt: '2026-09-10T12:00:00.000Z' })
    expect(after.src).not.toBe(before.src)
    expect(after.srcSet).not.toBe(before.srcSet)
  })

  it('renders native responsive sources without an optimizer URL or fallback preload', () => {
    const html = renderToStaticMarkup(
      createElement(PayloadImage, {
        resource: media,
        src: media.url!,
        alt: 'Parish gathering',
        sizes: '(max-width: 767px) 100vw, 50vw',
        fill: true,
        priority: true,
      }),
    )
    expect(html).toContain('<source srcSet=')
    expect(html).toContain('sizes="(max-width: 767px) 100vw, 50vw"')
    expect(html).toContain('loading="eager"')
    expect(html).toContain('fetchPriority="high"')
    expect(html).not.toContain('/_next/image')
    expect(html).not.toContain('rel="preload"')
  })
})
