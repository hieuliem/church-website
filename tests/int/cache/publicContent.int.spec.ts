import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, Config } from 'payload'

const state = vi.hoisted(() => ({
  entries: new Map<string, unknown>(),
  find: vi.fn(),
  findGlobal: vi.fn(),
  revalidateTag: vi.fn(),
}))
vi.mock('@payload-config', () => ({ default: Promise.resolve({}) }))
vi.mock('payload', () => ({ getPayload: async () => state }))
vi.mock('next/cache', () => ({
  unstable_cache: (loader: () => Promise<unknown>, keys: string[]) => async () => {
    const key = JSON.stringify(keys)
    if (state.entries.has(key)) return state.entries.get(key)
    const result = await loader()
    state.entries.set(key, result)
    return result
  },
  revalidateTag: (tag: string, profile: unknown) => {
    state.revalidateTag(tag, profile)
    state.entries.clear()
  },
}))

import { findPublicContent } from '@/utilities/findPublicContent'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getActiveEventSplash } from '@/features/event-splash/lib/getActiveEventSplash'
import { getFeaturedLivestream } from '@/features/livestream/lib/getFeaturedLivestream'
import { publicContentCachePlugin } from '@/plugins/publicContentCache'

beforeEach(() => {
  state.entries.clear()
  vi.clearAllMocks()
  vi.useRealTimers()
})

describe('public content caching', () => {
  it('reuses identical anonymous queries but separates pagination and filters', async () => {
    state.find.mockResolvedValue({ docs: [] })
    await findPublicContent({ collection: 'posts', page: 1 })
    await findPublicContent({ collection: 'posts', page: 1 })
    await findPublicContent({ collection: 'posts', page: 2 })
    await findPublicContent({ collection: 'posts', page: 1, where: { slug: { equals: 'news' } } })
    expect(state.find).toHaveBeenCalledTimes(3)
    expect(state.find).toHaveBeenCalledWith(
      expect.objectContaining({ draft: false, overrideAccess: false }),
    )
  })

  it('does not cache failed reads', async () => {
    state.find
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ docs: [{ id: 1 }] })
    await expect(findPublicContent({ collection: 'posts' })).rejects.toThrow('offline')
    await expect(findPublicContent({ collection: 'posts' })).resolves.toEqual({ docs: [{ id: 1 }] })
    expect(state.find).toHaveBeenCalledTimes(2)
  })

  it('separates global population depths', async () => {
    state.findGlobal.mockImplementation(async ({ depth }) => ({ depth }))
    expect(await getCachedGlobal('homepage', 1)()).toEqual({ depth: 1 })
    expect(await getCachedGlobal('homepage', 2)()).toEqual({ depth: 2 })
    await getCachedGlobal('homepage', 1)()
    expect(state.findGlobal).toHaveBeenCalledTimes(2)
  })

  it('refreshes cached data after edits and deletes, preserving hooks and private collections', async () => {
    const existing = vi.fn()
    const privateCollection = { slug: 'school-families', fields: [] }
    const config = await publicContentCachePlugin({
      collections: [
        { slug: 'posts', fields: [], hooks: { afterChange: [existing] } },
        privateCollection,
      ],
    } as unknown as Config)
    const hooks = config.collections![0].hooks!
    expect(hooks.afterChange![0]).toBe(existing)
    expect(config.collections![1]).toBe(privateCollection)
    state.find.mockResolvedValue({ docs: [{ id: 1 }] })
    await findPublicContent({ collection: 'posts' })
    state.find.mockResolvedValue({ docs: [{ id: 2 }] })
    const args = { doc: {}, req: { context: {} } }
    await hooks.afterChange!.at(-1)!(args as Parameters<CollectionAfterChangeHook>[0])
    expect(await findPublicContent({ collection: 'posts' })).toEqual({ docs: [{ id: 2 }] })
    await hooks.afterDelete!.at(-1)!(args as Parameters<CollectionAfterDeleteHook>[0])
    expect(state.revalidateTag).toHaveBeenCalledWith('public-content', { expire: 0 })
    state.revalidateTag.mockClear()
    await hooks.afterChange!.at(-1)!({
      ...args,
      req: { context: { disableRevalidate: true } },
    } as unknown as Parameters<CollectionAfterChangeHook>[0])
    expect(state.revalidateTag).not.toHaveBeenCalled()
  })

  it('honors splash schedule boundaries without new database reads', async () => {
    vi.useFakeTimers()
    state.find.mockResolvedValue({
      docs: [{ id: 1, startsAt: '2026-09-25T12:00:00Z', endsAt: '2026-09-25T13:00:00Z' }],
    })
    vi.setSystemTime(new Date('2026-09-25T11:59:00Z'))
    expect(await getActiveEventSplash()).toBeNull()
    vi.setSystemTime(new Date('2026-09-25T12:00:00Z'))
    expect(await getActiveEventSplash()).toMatchObject({ id: 1 })
    vi.setSystemTime(new Date('2026-09-25T13:00:01Z'))
    expect(await getActiveEventSplash()).toBeNull()
    expect(state.find).toHaveBeenCalledTimes(1)
  })

  it('selects an eligible livestream even when an earlier candidate is not promoted', async () => {
    state.find.mockResolvedValue({
      docs: [
        { id: 1, startAt: '2026-09-25T12:00:00Z', endAt: '2026-09-25T13:00:00Z' },
        {
          id: 2,
          startAt: '2026-09-25T14:00:00Z',
          endAt: '2026-09-25T15:00:00Z',
          promotionStartsAt: '2026-09-25T10:00:00Z',
        },
      ],
    })
    expect(await getFeaturedLivestream(new Date('2026-09-25T11:00:00Z'))).toMatchObject({ id: 2 })
    expect(await getFeaturedLivestream(new Date('2026-09-25T15:00:00Z'))).toBeNull()
    expect(state.find).toHaveBeenCalledTimes(1)
  })
})
