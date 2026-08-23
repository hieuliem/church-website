export const VSL_SCHOOL_YEAR = '2026–2027'
export const VSL_AFFIRMATION_VERSION = '2026-2027-v1'

export const VSL_PROGRAM_OPTIONS = [
  { label: 'Việt Ngữ only · Vietnamese Language', value: 'vietnamese' },
  { label: 'Giáo Lý only · Catechism', value: 'catechism' },
  { label: 'Giáo Lý & Việt Ngữ · Catechism and Vietnamese', value: 'both' },
] as const

export const VSL_CHILD_ORDER_OPTIONS = [
  { label: 'First child', value: '1' },
  { label: 'Second child', value: '2' },
  { label: 'Third child', value: '3' },
  { label: 'Fourth or additional child', value: '4' },
] as const

export type VSLProgram = (typeof VSL_PROGRAM_OPTIONS)[number]['value']
export type VSLChildOrder = (typeof VSL_CHILD_ORDER_OPTIONS)[number]['value']

const singleProgramRates: Record<VSLChildOrder, number> = {
  '1': 100,
  '2': 90,
  '3': 80,
  '4': 40,
}

const combinedProgramRates: Record<VSLChildOrder, number> = {
  '1': 200,
  '2': 180,
  '3': 160,
  '4': 80,
}

export function getVSLExpectedTuition(
  program: VSLProgram | null | undefined,
  childOrder: VSLChildOrder | null | undefined,
): number | null {
  if (!program || !childOrder) return null

  return program === 'both' ? combinedProgramRates[childOrder] : singleProgramRates[childOrder]
}

export function isVSLProgram(value: unknown): value is VSLProgram {
  return VSL_PROGRAM_OPTIONS.some((option) => option.value === value)
}

export function isVSLChildOrder(value: unknown): value is VSLChildOrder {
  return VSL_CHILD_ORDER_OPTIONS.some((option) => option.value === value)
}

export function getVSLTuitionOrder(siblingOrder: number): VSLChildOrder {
  if (siblingOrder <= 1) return '1'
  if (siblingOrder === 2) return '2'
  if (siblingOrder === 3) return '3'
  return '4'
}
