export type PastorHomily = {
  date: string
  imageAlt: string
  imageURL: string | null
  isToday: boolean
  title: string
  url: string
  videoURL: string | null
}

type WordPressPost = {
  content?: {
    rendered?: string
  }
  date?: string
  link?: string
  title?: {
    rendered?: string
  }
}

const WORDPRESS_POSTS_API = 'https://loi-nhap-the.com/wp-json/wp/v2/posts'
const LOI_CHUA_MOI_NGAY_CATEGORY = '14'

function decodeHTMLEntities(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number.parseInt(code, 10)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 16)),
    )
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
}

function extractPostImage(post: WordPressPost): {
  alt: string
  url: string
} | null {
  const content = post.content?.rendered ?? ''
  const imageTag = content.match(/<img\b[^>]*>/i)?.[0]

  if (!imageTag) {
    return null
  }

  const src = imageTag.match(/\bsrc=["']([^"']+)["']/i)?.[1]

  if (!src) {
    return null
  }

  const alt = imageTag.match(/\balt=["']([^"']*)["']/i)?.[1] ?? ''
  const decodedSrc = decodeHTMLEntities(src)

  return {
    alt: decodeHTMLEntities(alt),
    url: new URL(decodedSrc, 'https://loi-nhap-the.com').toString(),
  }
}

function extractYouTubeURL(content: string): string | null {
  const match = content.match(/https:\/\/www\.youtube\.com\/embed\/([^?"'&<]+)/i)

  if (!match?.[1]) {
    return null
  }

  return `https://www.youtube.com/watch?v=${match[1]}`
}

function getRichmondCalendarDate(): {
  date: string
  dayOfWeek: number
  utcDate: Date
} {
  const parts = new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: '2-digit',
    timeZone: 'America/New_York',
    year: 'numeric',
  }).formatToParts(new Date())

  const year = Number(parts.find((part) => part.type === 'year')?.value)
  const month = Number(parts.find((part) => part.type === 'month')?.value)
  const day = Number(parts.find((part) => part.type === 'day')?.value)

  const utcDate = new Date(Date.UTC(year, month - 1, day))

  return {
    date: utcDate.toISOString().slice(0, 10),
    dayOfWeek: utcDate.getUTCDay(),
    utcDate,
  }
}

function getWordPressBatchDate(currentDate: Date, dayOfWeek: number): string {
  // Lời Nhập Thể publishes each Monday–Sunday set together
  // on the Saturday 9–15 days before the intended liturgical date.
  //
  // Monday    → 9 days earlier
  // Tuesday   → 10
  // Wednesday → 11
  // Thursday  → 12
  // Friday    → 13
  // Saturday  → 14
  // Sunday    → 15

  const offsetDays = dayOfWeek === 0 ? 15 : dayOfWeek + 8

  const batchDate = new Date(currentDate)
  batchDate.setUTCDate(batchDate.getUTCDate() - offsetDays)

  return batchDate.toISOString().slice(0, 10)
}

function getDailyPostIndex(dayOfWeek: number): number {
  // WordPress batch ordered ascending:
  // Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.

  return dayOfWeek === 0 ? 6 : dayOfWeek - 1
}

export async function getLatestPastorHomily(): Promise<PastorHomily | null> {
  try {
    const today = getRichmondCalendarDate()

    const batchDate = getWordPressBatchDate(today.utcDate, today.dayOfWeek)

    const params = new URLSearchParams({
      _fields: 'id,date,link,title,content',
      after: `${batchDate}T00:00:00`,
      before: `${batchDate}T23:59:59`,
      categories: LOI_CHUA_MOI_NGAY_CATEGORY,
      order: 'asc',
      orderby: 'date',
      per_page: '10',
    })

    const response = await fetch(`${WORDPRESS_POSTS_API}?${params.toString()}`, {
      headers: {
        Accept: 'application/json',
      },
      next: {
        revalidate: 1800,
      },
    })

    if (!response.ok) {
      return null
    }

    const posts = (await response.json()) as WordPressPost[]

    // A complete Lời Chúa Mỗi Ngày publishing batch contains
    // exactly one reflection for each Monday–Sunday liturgical day.
    // Prefer showing the graceful fallback over presenting the wrong homily.
    if (posts.length < 7) {
      return null
    }

    const post = posts[getDailyPostIndex(today.dayOfWeek)]

    const rawTitle = post?.title?.rendered?.trim()
    const url = post?.link?.trim()

    if (!rawTitle || !url) {
      return null
    }

    const title = decodeHTMLEntities(rawTitle)
    const image = extractPostImage(post)

    return {
      date: today.date,
      imageAlt: image?.alt || title,
      imageURL: image?.url ?? null,
      isToday: true,
      title,
      url,
      videoURL: extractYouTubeURL(post.content?.rendered ?? ''),
    }
  } catch {
    return null
  }
}
