export const VSL_PUBLIC_PATH = '/ministries/truong-thanh-vinh-son-liem'

function validWebURL(value: string | undefined): URL | null {
  if (!value?.trim()) return null

  try {
    const url = new URL(value.trim())
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null
  } catch {
    return null
  }
}

export function getVSLPublicURL(): URL {
  const configuredURL = validWebURL(process.env.VSL_PUBLIC_URL)
  if (configuredURL) {
    configuredURL.search = ''
    configuredURL.hash = ''
    return configuredURL
  }

  const serverURL =
    validWebURL(process.env.NEXT_PUBLIC_SERVER_URL) || new URL('http://localhost:3000')

  return new URL(VSL_PUBLIC_PATH, serverURL)
}
