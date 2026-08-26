import { randomUUID } from 'node:crypto'

export const vslFamilyRegistrationTypes = ['parish', 'non-parish'] as const

export type VSLFamilyRegistrationType = (typeof vslFamilyRegistrationTypes)[number]

export function isVSLFamilyRegistrationType(
  value: unknown,
): value is VSLFamilyRegistrationType {
  return vslFamilyRegistrationTypes.includes(value as VSLFamilyRegistrationType)
}

export function createVSLSchoolFamilyID(): string {
  return `VSL-F-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`
}

export function normalizeVSLFamilyID(value: string | null | undefined): string {
  return value?.trim().toUpperCase() || ''
}

export function getVSLFamilyDisplayID(family: {
  parishFamilyID?: string | null
  schoolFamilyID: string
}): string {
  return family.parishFamilyID?.trim() || family.schoolFamilyID
}
