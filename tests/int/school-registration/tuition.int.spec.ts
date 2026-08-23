import { describe, expect, it } from 'vitest'

import { getVSLExpectedTuition, getVSLTuitionOrder } from '@/features/school-registration/tuition'

describe('VSL registration tuition', () => {
  it.each([
    ['vietnamese', '1', 100],
    ['vietnamese', '2', 90],
    ['vietnamese', '3', 80],
    ['vietnamese', '4', 40],
    ['catechism', '1', 100],
    ['catechism', '2', 90],
    ['catechism', '3', 80],
    ['catechism', '4', 40],
    ['both', '1', 200],
    ['both', '2', 180],
    ['both', '3', 160],
    ['both', '4', 80],
  ] as const)('charges %s child %s exactly $%i', (program, childOrder, expected) => {
    expect(getVSLExpectedTuition(program, childOrder)).toBe(expected)
  })

  it('does not calculate an incomplete selection', () => {
    expect(getVSLExpectedTuition(undefined, '1')).toBeNull()
    expect(getVSLExpectedTuition('both', undefined)).toBeNull()
  })

  it('assigns the fourth-child rate to every additional sibling', () => {
    expect(getVSLTuitionOrder(1)).toBe('1')
    expect(getVSLTuitionOrder(3)).toBe('3')
    expect(getVSLTuitionOrder(4)).toBe('4')
    expect(getVSLTuitionOrder(7)).toBe('4')
  })
})
