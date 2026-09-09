import type { Media } from '@/payload-types'
import { getMediaUrl } from './getMediaUrl'

/** Use only proportional variants: square and OG crops have different compositions. */
export function getResponsiveMedia(media: Media) {
  const variants = [
    media.sizes?.thumbnail,
    media.sizes?.small,
    media.sizes?.medium,
    media.sizes?.large,
    media.sizes?.xlarge,
  ].filter((size) => size?.url && size.width && size.width > 0)
  const byWidth = new Map(variants.map((size) => [size!.width!, size!]))
  const sorted = [...byWidth.values()].sort((a, b) => a.width! - b.width!)
  const largest = sorted.at(-1)

  return {
    src: getMediaUrl(largest?.url || media.url, media.updatedAt),
    width: largest?.width ?? media.width ?? undefined,
    height: largest?.height ?? media.height ?? undefined,
    srcSet: sorted.length
      ? sorted.map((size) => `${getMediaUrl(size.url, media.updatedAt)} ${size.width}w`).join(', ')
      : undefined,
  }
}
