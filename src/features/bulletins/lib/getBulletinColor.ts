export type BulletinColor = 'blue' | 'green' | 'red' | 'violet' | 'rose' | 'white' | 'gold'

const colorAliases: Record<string, BulletinColor> = {
  blue: 'blue',
  green: 'green',
  red: 'red',
  violet: 'violet',
  purple: 'violet',
  rose: 'rose',
  pink: 'rose',
  white: 'white',
  cream: 'white',
  gold: 'gold',
  golden: 'gold',
}

export function getBulletinColor(value?: string | null): BulletinColor {
  if (!value) {
    return 'blue'
  }

  return colorAliases[value.trim().toLowerCase()] ?? 'blue'
}
