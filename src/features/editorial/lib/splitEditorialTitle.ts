export interface EditorialTitle {
  title: string
  subtitle?: string
}

const DELIMITERS = [' — ', ' – ', ' - ']

export function splitEditorialTitle(value?: string | null): EditorialTitle {
  if (!value) {
    return {
      title: '',
    }
  }

  for (const delimiter of DELIMITERS) {
    const index = value.indexOf(delimiter)

    if (index > -1) {
      return {
        title: value.slice(0, index).trim(),
        subtitle: value.slice(index + delimiter.length).trim(),
      }
    }
  }

  return {
    title: value,
  }
}
