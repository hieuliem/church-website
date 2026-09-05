import { Media } from '@/components/Media'
import type { Media as MediaType } from '@/payload-types'

export function MinistryGalleries({ images }: { images: (number | MediaType)[] }) {
  const populated = images.filter(
    (image): image is MediaType => typeof image === 'object' && Boolean(image),
  )
  if (!populated.length) {
    return (
      <p className="mt-10 rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">
        Event galleries will appear here as celebrations are added to the shared Media library.
      </p>
    )
  }

  return (
    <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">
      {populated.map((image, index) => (
        <figure
          className={`relative overflow-hidden rounded-2xl bg-muted ${index === 0 ? 'col-span-2 row-span-2 aspect-square md:aspect-auto' : 'aspect-square'}`}
          key={image.id}
        >
          <Media
            fill
            imgClassName="object-cover"
            pictureClassName="absolute inset-0"
            resource={image}
            size="(max-width: 767px) 50vw, 33vw"
          />
        </figure>
      ))}
    </div>
  )
}
