import { describe, expect, it } from 'vitest'

import {
  getGoogleDriveFileID,
  getHymnPDFInfo,
  getHymnPracticeHref,
  normalizeHymnAlias,
  resolveHymnAudioSource,
  resolveHymnBackHref,
  validateHymnAlias,
} from '@/features/calendar/lib/hymnAudio'

describe('hymn audio & PDF helpers', () => {
  it('extracts Google Drive file IDs from supported Drive link formats', () => {
    expect(
      getGoogleDriveFileID('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/view?usp=sharing'),
    ).toBe('1AbCdEfGhIjKlMnOpQrStUvWxYz')

    expect(
      getGoogleDriveFileID('https://drive.google.com/open?id=1AbCdEfGhIjKlMnOpQrStUvWxYz'),
    ).toBe('1AbCdEfGhIjKlMnOpQrStUvWxYz')

    expect(
      getGoogleDriveFileID('https://drive.usercontent.google.com/download?id=1AbCdEfGhIjKlMnOpQrStUvWxYz&export=download'),
    ).toBe('1AbCdEfGhIjKlMnOpQrStUvWxYz')

    expect(getGoogleDriveFileID('https://example.com/song.mp3')).toBeNull()
    expect(getGoogleDriveFileID('https://youtu.be/d6h7WsrDgxI')).toBeNull()
  })

  it('prefers uploaded Media MP3 over mp3URL', () => {
    const audio = resolveHymnAudioSource({
      mp3: {
        id: 10,
        url: '/api/media/file/psalm.mp3',
        filename: 'psalm.mp3',
      } as never,
      mp3URL: 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/view',
    })

    expect(audio).toEqual({
      kind: 'audio',
      url: '/api/media/file/psalm.mp3',
      filename: 'psalm.mp3',
      isUploadedMedia: true,
    })
  })

  it('recognizes YouTube links for embedded playback', () => {
    const audio = resolveHymnAudioSource({
      mp3URL: 'https://youtu.be/d6h7WsrDgxI',
    })

    expect(audio).toEqual({
      kind: 'youtube',
      videoId: 'd6h7WsrDgxI',
      embedURL: 'https://www.youtube-nocookie.com/embed/d6h7WsrDgxI?rel=0',
      watchURL: 'https://www.youtube.com/watch?v=d6h7WsrDgxI',
    })
  })

  it('treats un-imported Google Drive links as external links and direct audio URLs as native audio', () => {
    expect(
      resolveHymnAudioSource({
        mp3URL: 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/view',
      }),
    ).toEqual({
      kind: 'external',
      url: 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/view',
      isGoogleDrive: true,
    })

    expect(
      resolveHymnAudioSource({
        mp3URL: 'https://cdn.example.com/audio/psalm.mp3',
      }),
    ).toEqual({
      kind: 'audio',
      url: 'https://cdn.example.com/audio/psalm.mp3',
      isUploadedMedia: false,
    })
  })

  it('resolves uploaded PDF info safely', () => {
    expect(
      getHymnPDFInfo({
        pdf: {
          id: 20,
          url: '/api/media/file/psalm.pdf',
          filename: 'psalm.pdf',
        } as never,
      }),
    ).toEqual({
      url: '/api/media/file/psalm.pdf',
      filename: 'psalm.pdf',
    })

    expect(getHymnPDFInfo({ pdf: 20 })).toBeNull()
  })

  it('uses alias for practice URL when set and falls back to /hymns/[id] when omitted', () => {
    expect(getHymnPracticeHref({ id: 36, alias: 'Me-Thien-Chua' })).toBe('/hymns/me-thien-chua')
    expect(getHymnPracticeHref({ id: 36, alias: '/me-thien-chua/' })).toBe('/hymns/me-thien-chua')
    expect(getHymnPracticeHref({ id: 36, alias: '' })).toBe('/hymns/36')
    expect(getHymnPracticeHref({ id: 36, alias: null })).toBe('/hymns/36')
    expect(getHymnPracticeHref({ id: 36 })).toBe('/hymns/36')
  })

  it('normalizes and validates hymn aliases', () => {
    expect(normalizeHymnAlias(' /Me-Thien-Chua/ ')).toBe('me-thien-chua')
    expect(normalizeHymnAlias('   ')).toBeNull()

    expect(validateHymnAlias('')).toBe(true)
    expect(validateHymnAlias('me-thien-chua-2027')).toBe(true)
    expect(validateHymnAlias('12345')).toContain('numbers only')
    expect(validateHymnAlias('invalid alias!')).toContain('lowercase letters')
  })

  it('resolves Back to Calendar link for ministry subdomains and safe from paths', () => {
    expect(resolveHymnBackHref({ hostname: 'seraphim.chungnhan.org' })).toBe('/')
    expect(resolveHymnBackHref({ hostname: 'chungnhan.org' })).toBe('/calendar')
    expect(resolveHymnBackHref({ hostname: 'www.chungnhan.org' })).toBe('/calendar')
    expect(resolveHymnBackHref({ hostname: 'localhost:3000' })).toBe('/calendar')
    expect(
      resolveHymnBackHref({ from: '/ministries/seraphim', hostname: 'chungnhan.org' }),
    ).toBe('/ministries/seraphim')
    expect(
      resolveHymnBackHref({ from: '//evil.example.com', hostname: 'seraphim.chungnhan.org' }),
    ).toBe('/')
    expect(
      resolveHymnBackHref({ from: 'https://evil.example.com', hostname: 'chungnhan.org' }),
    ).toBe('/calendar')
  })
})
