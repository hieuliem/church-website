import Image, { type ImageProps } from 'next/image'
import type { Media } from '@/payload-types'
import { getResponsiveMedia } from '@/utilities/getResponsiveMedia'

type Props = Omit<ImageProps, 'resource'> & {
  resource?: Media | number | string | null
  pictureClassName?: string
}

/** A native picture source preserves responsive selection without runtime transforms. */
export function PayloadImage({ resource, pictureClassName, ...props }: Props) {
  const media = resource && typeof resource === 'object' ? getResponsiveMedia(resource) : null
  const sizes = props.sizes || '100vw'
  const eager = props.priority || props.preload || props.loading === 'eager'

  return (
    <picture className={pictureClassName}>
      {media?.srcSet && <source srcSet={media.srcSet} sizes={sizes} />}
      <Image
        {...props}
        alt={props.alt}
        src={media?.src || props.src}
        width={props.fill ? undefined : (media?.width ?? props.width)}
        height={props.fill ? undefined : (media?.height ?? props.height)}
        sizes={sizes}
        unoptimized
        // Next's preload would fetch the fallback as well as the picture candidate.
        priority={media?.srcSet ? false : props.priority}
        preload={media?.srcSet ? false : props.preload}
        loading={eager ? 'eager' : props.loading}
        fetchPriority={eager ? 'high' : props.fetchPriority}
      />
    </picture>
  )
}
