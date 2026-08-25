import type { Access, FieldAccess, Where } from 'payload'

export const userRoles = [
  'administrator',
  'editor',
  'calendar-manager',
  'calendar-contributor',
  'contributor',
  'school-manager',
  'school-teacher',
] as const

export type UserRole = (typeof userRoles)[number]

type RoleUser =
  | {
      collection?: string
      id?: number | string
      role?: UserRole | null
    }
  | null
  | undefined

export function getUserRole(user: RoleUser): UserRole | null {
  if (!user) return null
  if (user.collection && user.collection !== 'users') return null

  // Existing installations predate roles. The migration promotes those
  // accounts to Administrator; this fallback prevents a deployment lockout
  // during the brief interval before that migration completes.
  return user.role ?? 'administrator'
}

export function hasRole(user: RoleUser, roles: readonly UserRole[]): boolean {
  const role = getUserRole(user)
  return role ? roles.includes(role) : false
}

const roleAccess =
  (roles: readonly UserRole[]): Access =>
  ({ req }) =>
    hasRole(req.user, roles)
const roleFieldAccess =
  (roles: readonly UserRole[]): FieldAccess =>
  ({ req }) =>
    hasRole(req.user, roles)

export const isAdministrator = roleAccess(['administrator'])
export const isAdministratorField = roleFieldAccess(['administrator'])
export const canManageSiteContent = roleAccess(['administrator', 'editor'])
export const canManageSiteContentField = roleFieldAccess(['administrator', 'editor'])
export const canManageCalendar = roleAccess(['administrator', 'calendar-manager'])
export const canEditCalendar = roleAccess([
  'administrator',
  'calendar-manager',
  'calendar-contributor',
])
export const canManageCalendarOrPublished: Access = ({ req }) =>
  hasRole(req.user, ['administrator', 'calendar-manager', 'calendar-contributor'])
    ? true
    : { _status: { equals: 'published' } }
export const canContributeContent = roleAccess(['administrator', 'editor', 'contributor'])
export const canDeleteContent = canManageSiteContent
export const canReadEditorialContent: Access = ({ req }) =>
  hasRole(req.user, ['administrator', 'editor', 'contributor'])
    ? true
    : { _status: { equals: 'published' } }
export const canCreateMedia = roleAccess([
  'administrator',
  'editor',
  'calendar-manager',
  'calendar-contributor',
  'contributor',
])
export const canUpdateMedia = roleAccess(['administrator', 'editor', 'calendar-manager'])
export const canDeleteMedia = canManageSiteContent
export const canManageSchool = roleAccess(['administrator', 'school-manager'])
export const canManageSchoolPage = roleAccess(['administrator', 'editor', 'school-manager'])

export const canReadUsers: Access = ({ req }) => {
  if (hasRole(req.user, ['administrator'])) return true
  if (hasRole(req.user, ['school-manager'])) return { role: { equals: 'school-teacher' } } as Where
  return req.user?.id ? ({ id: { equals: req.user.id } } as Where) : false
}

export const canUpdateUsers: Access = ({ req }) => {
  if (hasRole(req.user, ['administrator'])) return true
  return req.user?.id ? ({ id: { equals: req.user.id } } as Where) : false
}

export function canUseCalendarTools(req: { user?: RoleUser }): boolean {
  return hasRole(req.user, ['administrator', 'calendar-manager'])
}

export function canUseBroadcastCenter(req: { user?: RoleUser }): boolean {
  return hasRole(req.user, ['administrator', 'editor'])
}

export function canUseSchoolDataTools(req: { user?: RoleUser }): boolean {
  return hasRole(req.user, ['administrator', 'school-manager'])
}

export function canUseSchoolRosters(req: { user?: RoleUser }): boolean {
  return hasRole(req.user, ['administrator', 'school-manager', 'school-teacher'])
}

export function hideUnless(user: RoleUser, roles: readonly UserRole[]): boolean {
  return !hasRole(user, roles)
}
