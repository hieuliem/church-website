export async function safeLoad<T>(loader: () => Promise<T>, label: string): Promise<T | null> {
  try {
    return await loader()
  } catch (error) {
    console.error(`[${label}]`, error)
    return null
  }
}
