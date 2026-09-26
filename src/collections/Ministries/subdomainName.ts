export function normalizeSubdomainName(value: unknown) {
  return typeof value === 'string' ? value.trim().toLowerCase() || null : value
}

export function validateSubdomainName(value: unknown): true | string {
  const name = normalizeSubdomainName(value)
  if (name == null) return true
  if (typeof name !== 'string' || !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(name)) {
    return 'Use 1–63 letters, numbers, or hyphens; start and end with a letter or number. Enter the name only, without .chungnhan.org.'
  }
  if (name === 'www') return 'www is reserved for the main website.'
  return true
}
