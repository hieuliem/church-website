import { describe, expect, it } from 'vitest'

import {
  canEditCalendar,
  canManageCalendarOrPublished,
  canManageGroupEvents,
  canManageCalendarHymnSets,
  canReadManagedMinistries,
  canReadCalendarHymnSets,
  canUpdateManagedPosts,
  canCreateCalendarHymnSets,
  canManageSchool,
  canManageSchoolPage,
  canReadUsers,
  canUpdateUsers,
  canUseBroadcastCenter,
  canUseCalendarTools,
  canUseSchoolDataTools,
  canUseSchoolRosters,
  getUserRole,
  getManagedCalendarGroup,
  getManagedHymnCalendarGroup,
  hasRole,
} from '@/access/roles'
import { forceContributorDraft } from '@/hooks/forceContributorDraft'

describe('Admin roles', () => {
  it('keeps pre-role accounts safe during migration', () => {
    expect(getUserRole({ id: 1 })).toBe('administrator')
    expect(getUserRole({ collection: 'parent-accounts', id: 2 })).toBeNull()
    expect(getUserRole(null)).toBeNull()
  })

  it('limits student records to Administrators and School Managers', async () => {
    const administrator = await canManageSchool({
      req: { user: { role: 'administrator' } },
    } as never)
    const schoolManager = await canManageSchool({
      req: { user: { role: 'school-manager' } },
    } as never)
    const editor = await canManageSchool({ req: { user: { role: 'editor' } } } as never)

    expect(administrator).toBe(true)
    expect(schoolManager).toBe(true)
    expect(editor).toBe(false)
  })

  it('lets school staff manage the public VSL registration switch', async () => {
    const administrator = await canManageSchoolPage({
      req: { user: { role: 'administrator' } },
    } as never)
    const editor = await canManageSchoolPage({ req: { user: { role: 'editor' } } } as never)
    const schoolManager = await canManageSchoolPage({
      req: { user: { role: 'school-manager' } },
    } as never)
    const contributor = await canManageSchoolPage({
      req: { user: { role: 'contributor' } },
    } as never)

    expect(administrator).toBe(true)
    expect(editor).toBe(true)
    expect(schoolManager).toBe(true)
    expect(contributor).toBe(false)
  })

  it('limits calendar tools to Administrators and Calendar Managers', () => {
    expect(canUseCalendarTools({ user: { role: 'administrator' } })).toBe(true)
    expect(canUseCalendarTools({ user: { role: 'calendar-manager' } })).toBe(true)
    expect(canUseCalendarTools({ user: { role: 'editor' } })).toBe(false)
    expect(canUseCalendarTools({ user: { role: 'calendar-contributor' } })).toBe(false)
    expect(canUseCalendarTools({ user: { role: 'contributor' } })).toBe(false)
  })

  it('lets Calendar Contributors edit individual calendar entries', async () => {
    const canEdit = await canEditCalendar({
      req: { user: { role: 'calendar-contributor' } },
    } as never)

    expect(canEdit).toBe(true)
  })

  it('limits broadcast operations to Administrators and Editors', () => {
    expect(canUseBroadcastCenter({ user: { role: 'administrator' } })).toBe(true)
    expect(canUseBroadcastCenter({ user: { role: 'editor' } })).toBe(true)
    expect(canUseBroadcastCenter({ user: { role: 'calendar-manager' } })).toBe(false)
    expect(canUseBroadcastCenter({ user: { role: 'contributor' } })).toBe(false)
  })

  it('limits protected school data tools to Administrators and School Managers', () => {
    expect(canUseSchoolDataTools({ user: { role: 'administrator' } })).toBe(true)
    expect(canUseSchoolDataTools({ user: { role: 'school-manager' } })).toBe(true)
    expect(canUseSchoolDataTools({ user: { role: 'editor' } })).toBe(false)
    expect(canUseSchoolDataTools({ user: { role: 'calendar-manager' } })).toBe(false)
    expect(canUseSchoolDataTools({ user: { role: 'calendar-contributor' } })).toBe(false)
    expect(canUseSchoolDataTools({ user: { role: 'school-teacher' } })).toBe(false)
  })

  it('lets School Teachers enter the restricted roster view only', () => {
    expect(canUseSchoolRosters({ user: { role: 'administrator' } })).toBe(true)
    expect(canUseSchoolRosters({ user: { role: 'school-manager' } })).toBe(true)
    expect(canUseSchoolRosters({ user: { role: 'school-teacher' } })).toBe(true)
    expect(canUseSchoolRosters({ user: { role: 'editor' } })).toBe(false)
  })

  it('lets School Managers find teacher accounts for linking without editing them', async () => {
    const schoolManager = { id: 8, role: 'school-manager' as const }

    expect(await canReadUsers({ req: { user: schoolManager } } as never)).toEqual({
      role: { equals: 'school-teacher' },
    })
    expect(await canUpdateUsers({ req: { user: schoolManager } } as never)).toEqual({
      id: { equals: 8 },
    })
  })

  it('does not grant permissions to signed-out visitors', () => {
    expect(hasRole(null, ['administrator'])).toBe(false)
    expect(canUseCalendarTools({})).toBe(false)
  })

  it('limits Group Managers to their assigned ministry', async () => {
    const manager = { role: 'group-manager' as const, managedCalendarGroup: 'seraphim' }

    expect(getManagedCalendarGroup(manager)).toBe('seraphim')
    expect(await canReadManagedMinistries({ req: { user: manager } } as never)).toEqual({
      calendarGroup: { equals: 'seraphim' },
    })
    expect(await canUpdateManagedPosts({ req: { user: manager } } as never)).toEqual({
      'ministries.calendarGroup': { equals: 'seraphim' },
    })
    expect(await canManageGroupEvents({ req: { user: manager } } as never)).toEqual({
      calendarGroups: { contains: 'seraphim' },
    })
  })

  it('gives an unassigned Group Manager no managed access', async () => {
    const manager = { role: 'group-manager' as const }

    expect(await canUpdateManagedPosts({ req: { user: manager } } as never)).toBe(false)
    expect(await canManageGroupEvents({ req: { user: manager } } as never)).toBe(false)
  })

  it('limits Hymns Managers to song sets for their assigned calendar', async () => {
    const manager = { role: 'hymns-manager' as const, managedCalendarGroup: 'seraphim' }

    expect(getManagedHymnCalendarGroup(manager)).toBe('seraphim')
    expect(getManagedCalendarGroup(manager)).toBeNull()
    expect(await canReadCalendarHymnSets({ req: { user: manager } } as never)).toEqual({
      calendarGroup: { equals: 'seraphim' },
    })
    expect(await canManageCalendarHymnSets({ req: { user: manager } } as never)).toEqual({
      calendarGroup: { equals: 'seraphim' },
    })
    expect(await canCreateCalendarHymnSets({ req: { user: manager } } as never)).toBe(true)
    expect(await canManageCalendarOrPublished({ req: { user: manager } } as never)).toBe(true)
  })

  it('denies Hymns Managers access when no calendar group is assigned', async () => {
    const manager = { role: 'hymns-manager' as const }

    expect(await canReadCalendarHymnSets({ req: { user: manager } } as never)).toBe(false)
    expect(await canManageCalendarHymnSets({ req: { user: manager } } as never)).toBe(false)
    expect(await canCreateCalendarHymnSets({ req: { user: manager } } as never)).toBe(false)
  })

  it('forces Contributor changes to remain drafts', async () => {
    const result = await forceContributorDraft({
      data: { title: 'A reflection', _status: 'published' },
      req: { user: { role: 'contributor' } },
    } as never)

    expect(result).toMatchObject({ title: 'A reflection', _status: 'draft' })
  })

  it('does not alter an Editor publishing decision', async () => {
    const result = await forceContributorDraft({
      data: { title: 'A reflection', _status: 'published' },
      req: { user: { role: 'editor' } },
    } as never)

    expect(result).toMatchObject({ _status: 'published' })
  })
})
