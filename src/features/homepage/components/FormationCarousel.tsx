'use client'

import type { Homepage } from '@/payload-types'
import {
  ArrowUpRight,
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  LibraryBig,
  Pause,
  Play,
  Scale,
  Sparkles,
} from 'lucide-react'
import Image from 'next/image'
import { type ComponentType, type UIEvent, useEffect, useRef, useState } from 'react'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { getYouTubeThumbnailURL, getYouTubeVideoID } from '@/features/livestream/lib/youtube'

type FormationCarouselData = Homepage['formationCarousel']

type FormationCarouselProps = {
  data?: FormationCarouselData | null
}

type FormationSlide = {
  eyebrow: string
  title: string
  description: string
  href: string | null
  thumbnailURL: string | null
  actionLabel: string
  icon: ComponentType<{ className?: string; strokeWidth?: number }>
  palette: string
}

const defaults = {
  eyebrow: 'Học Hỏi Đức Tin',
  heading: 'Để Lời Chúa thấm sâu vào đời sống.',
  description:
    'Cùng học hỏi Kinh Thánh và thần học qua những tài liệu được tuyển chọn cho hành trình đức tin mỗi tuần.',
}

function getYouTubeSlide(
  youtubeURL: string | null | undefined,
  slide: Omit<FormationSlide, 'href' | 'thumbnailURL'>,
): FormationSlide {
  const videoID = getYouTubeVideoID(youtubeURL)

  return {
    ...slide,
    href: videoID ? `https://www.youtube.com/watch?v=${videoID}` : null,
    thumbnailURL: getYouTubeThumbnailURL(youtubeURL),
  }
}

function getSlides(data?: FormationCarouselData | null): FormationSlide[] {
  return [
    {
      eyebrow: 'Kho Tàng Trực Tuyến',
      title: 'Lời Nhập Thể',
      description:
        'Lời Chúa mỗi ngày, học hỏi Kinh Thánh, thần học căn bản và những tài liệu nuôi dưỡng đời sống Kitô hữu.',
      href: 'https://loi-nhap-the.com',
      thumbnailURL: null,
      actionLabel: 'Khám phá trang web',
      icon: Sparkles,
      palette: 'from-[#173f57] via-[#235e72] to-[#b28a4c] text-white selection:bg-white/20',
    },
    getYouTubeSlide(data?.moralTheologyYoutubeURL, {
      eyebrow: 'Thần Học Luân Lý',
      title: 'Theo Thánh Tô-ma A-qui-nô',
      description: 'Các hành vi con người · Thói quen · Các nhân đức · Các tội',
      actionLabel: 'Xem bài học tuần này',
      icon: Scale,
      palette: 'from-[#352f51] via-[#5a4768] to-[#9b7354] text-white selection:bg-white/20',
    }),
    getYouTubeSlide(data?.wisdomBooksYoutubeURL, {
      eyebrow: 'Cựu Ước',
      title: 'Các Sách Khôn Ngoan',
      description: 'Gióp · Thánh Vịnh · Khôn Ngoan · Châm Ngôn · Huấn Ca · Giáo Sĩ · Diễm Tình Ca',
      actionLabel: 'Xem bài học tuần này',
      icon: LibraryBig,
      palette: 'from-[#3c3425] via-[#6b5635] to-[#b28a4c] text-white selection:bg-white/20',
    }),
    getYouTubeSlide(data?.johannineYoutubeURL, {
      eyebrow: 'Tân Ước',
      title: 'Các Tác Phẩm của Thánh Gio-an',
      description: 'Phúc Âm · Thư I, II, III Gio-an · Sách Khải Huyền',
      actionLabel: 'Xem bài học tuần này',
      icon: BookOpenText,
      palette: 'from-[#153d4d] via-[#285d68] to-[#88734d] text-white selection:bg-white/20',
    }),
  ]
}

export function FormationCarousel({ data }: FormationCarouselProps) {
  const [activeSlide, setActiveSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isInteracting, setIsInteracting] = useState(false)
  const trackRef = useRef<HTMLDivElement>(null)
  const slides = getSlides(data)

  useEffect(() => {
    if (
      isPaused ||
      isInteracting ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    const intervalID = window.setInterval(() => {
      setActiveSlide((currentSlide) => {
        const nextSlide = (currentSlide + 1) % slides.length

        trackRef.current?.scrollTo({
          left: nextSlide * trackRef.current.clientWidth,
          behavior: 'smooth',
        })

        return nextSlide
      })
    }, 6500)

    return () => window.clearInterval(intervalID)
  }, [isInteracting, isPaused, slides.length])

  if (data?.enabled === false) {
    return null
  }

  function goToSlide(index: number) {
    const normalizedIndex = (index + slides.length) % slides.length
    const track = trackRef.current

    setActiveSlide(normalizedIndex)
    track?.scrollTo({
      left: normalizedIndex * track.clientWidth,
      behavior: 'smooth',
    })
  }

  function handleScroll(event: UIEvent<HTMLDivElement>) {
    const track = event.currentTarget

    if (track.clientWidth === 0) {
      return
    }

    const nextIndex = Math.round(track.scrollLeft / track.clientWidth)

    if (nextIndex !== activeSlide && nextIndex >= 0 && nextIndex < slides.length) {
      setActiveSlide(nextIndex)
    }
  }

  return (
    <section aria-labelledby="formation-carousel-heading" className="mt-14 sm:mt-16 lg:mt-20">
      <div className="grid items-end gap-8 border-t border-border/70 pt-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:pt-16">
        <div className="max-w-3xl">
          <EditorialEyebrow>{data?.eyebrow || defaults.eyebrow}</EditorialEyebrow>

          <EditorialHeading
            as="h3"
            id="formation-carousel-heading"
            balance={false}
            className="mt-4 lg:whitespace-nowrap"
            size="lg"
          >
            {data?.heading || defaults.heading}
          </EditorialHeading>

          <SectionDivider className="mt-7" ornament />

          <p className="mt-7 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8 lg:whitespace-nowrap">
            {data?.description || defaults.description}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Previous formation slide"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm transition hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onClick={() => goToSlide(activeSlide - 1)}
          >
            <ChevronLeft aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
          </button>

          <span className="min-w-14 text-center text-sm font-semibold tabular-nums text-muted-foreground">
            {String(activeSlide + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
          </span>

          <button
            type="button"
            aria-label="Next formation slide"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm transition hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onClick={() => goToSlide(activeSlide + 1)}
          >
            <ChevronRight aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            aria-label={isPaused ? 'Resume automatic slides' : 'Pause automatic slides'}
            aria-pressed={isPaused}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm transition hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onClick={() => setIsPaused((paused) => !paused)}
          >
            {isPaused ? (
              <Play aria-hidden="true" className="h-4 w-4" fill="currentColor" strokeWidth={1.75} />
            ) : (
              <Pause aria-hidden="true" className="h-4 w-4" fill="currentColor" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      <div
        aria-label="Faith formation resources"
        aria-roledescription="carousel"
        className="relative mt-10"
        onBlurCapture={() => setIsInteracting(false)}
        onFocusCapture={() => setIsInteracting(true)}
        onMouseEnter={() => setIsInteracting(true)}
        onMouseLeave={() => setIsInteracting(false)}
        role="region"
      >
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-3xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onScroll={handleScroll}
        >
          {slides.map((slide, index) => {
            const Icon = slide.icon
            const content = (
              <>
                <div className={`absolute inset-0 bg-gradient-to-br ${slide.palette}`} />

                {slide.thumbnailURL ? (
                  <div className="absolute inset-0 lg:left-[48%]">
                    <Image
                      src={slide.thumbnailURL}
                      alt=""
                      fill
                      sizes="(max-width: 1023px) 100vw, 52vw"
                      className="object-cover opacity-45 transition duration-700 group-hover:scale-[1.025] group-hover:opacity-55 motion-reduce:transition-none"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-black/15 lg:from-black lg:via-black/35 lg:to-black/10" />
                  </div>
                ) : (
                  <>
                    <div
                      aria-hidden="true"
                      className="absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10 bg-white/[0.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute -bottom-28 right-20 h-72 w-72 rounded-full border border-white/10 bg-black/[0.06]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-2 right-8 font-serif text-[7rem] font-semibold leading-none tracking-[-0.08em] text-white/[0.07] sm:text-[11rem] lg:right-16 lg:text-[15rem]"
                    >
                      LỜI
                    </span>
                  </>
                )}

                <div className="relative flex min-h-[410px] flex-col justify-between p-7 sm:min-h-[440px] sm:p-10 lg:min-h-[480px] lg:max-w-[58%] lg:p-14">
                  <div>
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/15 text-white backdrop-blur-sm">
                      <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
                    </span>

                    <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-white/70 sm:text-sm">
                      {slide.eyebrow}
                    </p>

                    <h4 className="mt-4 max-w-[19ch] text-balance font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl lg:text-5xl">
                      {slide.title}
                    </h4>

                    <p className="mt-6 max-w-xl text-pretty text-base leading-7 text-white/72 sm:text-lg sm:leading-8">
                      {slide.description}
                    </p>
                  </div>

                  <div className="mt-10 flex items-center justify-between gap-6 border-t border-white/20 pt-6">
                    <span className="text-sm font-semibold uppercase tracking-[0.12em] text-white">
                      {slide.href ? slide.actionLabel : 'Video tuần này sẽ được cập nhật'}
                    </span>

                    {slide.href ? (
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-5 w-5 shrink-0 text-white transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
                        strokeWidth={1.75}
                      />
                    ) : null}
                  </div>
                </div>
              </>
            )

            return (
              <article
                aria-label={`${index + 1} of ${slides.length}: ${slide.title}`}
                aria-roledescription="slide"
                className="min-w-full snap-start"
                key={slide.title}
                role="group"
              >
                {slide.href ? (
                  <a
                    className="group relative block overflow-hidden rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
                    href={slide.href}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {content}
                  </a>
                ) : (
                  <div className="group relative overflow-hidden rounded-3xl">{content}</div>
                )}
              </article>
            )
          })}
        </div>

        <div className="mt-6 flex justify-center gap-2" role="group" aria-label="Choose a slide">
          {slides.map((slide, index) => (
            <button
              type="button"
              aria-label={`Show slide ${index + 1}: ${slide.title}`}
              aria-current={activeSlide === index ? 'true' : undefined}
              className={[
                'h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none',
                activeSlide === index ? 'w-8 bg-primary' : 'w-2 bg-primary/25 hover:bg-primary/45',
              ].join(' ')}
              key={slide.title}
              onClick={() => goToSlide(index)}
            />
          ))}
        </div>

        <p className="sr-only" aria-live="polite">
          Slide {activeSlide + 1} of {slides.length}: {slides[activeSlide]?.title}
        </p>
      </div>
    </section>
  )
}
