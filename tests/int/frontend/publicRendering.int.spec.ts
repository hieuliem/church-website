import React from 'react'
import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { EventSplash } from '@/payload-types'

const state = vi.hoisted(() => ({ toolbar: vi.fn(), issue: null as string | null }))
vi.mock('@payloadcms/admin-bar', () => ({
  PayloadAdminBar: () => {
    state.toolbar()
    return null
  },
}))
vi.mock('next/navigation', () => ({
  useSelectedLayoutSegments: () => [],
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(state.issue ? { issue: state.issue } : {}),
}))
vi.mock('@/components/AdminBar/index.scss', () => ({}))
vi.mock('@/features/event-splash/components/EventSplash', () => ({
  EventSplash: ({ splash }: { splash: EventSplash }) =>
    React.createElement('div', null, splash.heading),
}))

import { AdminBar } from '@/components/AdminBar'
import { ScheduledEventSplash } from '@/features/event-splash/components/ScheduledEventSplash'
import { BulletinBrowser } from '@/features/bulletins/BulletinBrowser'

beforeEach(() => {
  vi.clearAllMocks()
  sessionStorage.clear()
  window.history.replaceState({}, '', '/')
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('public rendering without repeated server work', () => {
  it('never mounts the authentication toolbar for an ordinary visitor', () => {
    render(React.createElement(AdminBar))
    expect(state.toolbar).not.toHaveBeenCalled()
  })

  it('keeps the toolbar available in preview', () => {
    render(React.createElement(AdminBar, { adminBarProps: { preview: true } }))
    expect(state.toolbar).toHaveBeenCalled()
  })

  it('supports editor opt-in, persistence, and opt-out', () => {
    window.history.replaceState({}, '', '/?editor=1')
    render(React.createElement(AdminBar))
    expect(state.toolbar).toHaveBeenCalled()
    cleanup()
    state.toolbar.mockClear()
    window.history.replaceState({}, '', '/calendar')
    render(React.createElement(AdminBar))
    expect(state.toolbar).toHaveBeenCalled()
    cleanup()
    state.toolbar.mockClear()
    window.history.replaceState({}, '', '/?editor=0')
    render(React.createElement(AdminBar))
    expect(state.toolbar).not.toHaveBeenCalled()
  })

  it('starts and expires a scheduled splash without a server request', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-09-28T12:00:00Z'))
    render(
      React.createElement(ScheduledEventSplash, {
        splashes: [
          {
            id: 1,
            heading: 'Parish event',
            startsAt: '2026-09-28T12:00:01Z',
            endsAt: '2026-09-28T12:00:02Z',
          } as EventSplash,
        ],
      }),
    )
    expect(screen.queryByText('Parish event')).toBeNull()
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.queryByText('Parish event')).not.toBeNull()
    act(() => {
      vi.advanceTimersByTime(1001)
    })
    expect(screen.queryByText('Parish event')).toBeNull()
  })

  it('preserves bulletin issue deep links and responds to browser navigation', () => {
    const bulletins = [43, 42].map((issueNumber) => ({
      id: issueNumber,
      issueNumber,
      filename: `${issueNumber}.pdf`,
      title: `Parish Bulletin ${issueNumber}`,
      url: `/files/${issueNumber}.pdf`,
      color: 'blue' as const,
    }))
    state.issue = '42'
    const view = render(React.createElement(BulletinBrowser, { bulletins }))
    expect(screen.getByRole('link', { name: 'Open Bulletin 42' }).getAttribute('href')).toBe(
      '/files/42.pdf',
    )
    state.issue = null
    view.rerender(React.createElement(BulletinBrowser, { bulletins }))
    expect(screen.getByRole('link', { name: 'Open Bulletin 43' }).getAttribute('href')).toBe(
      '/files/43.pdf',
    )
    state.issue = '999'
    view.rerender(React.createElement(BulletinBrowser, { bulletins }))
    expect(screen.getByRole('link', { name: 'Open Bulletin 43' })).toBeTruthy()
  })
})
