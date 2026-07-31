'use client'

import type { EventSplash as EventSplashData, Media } from '@/payload-types'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useId, useState } from 'react'

type EventSplashProps = {
    splash: EventSplashData
}

function getMediaURL(image: EventSplashData['image']): string | null {
    if (!image || typeof image === 'number') {
        return null
    }

    return (image as Media).url ?? null
}

export function EventSplash({ splash }: EventSplashProps) {
    const titleID = useId()
    const storageKey = `event-splash-dismissed-${splash.id}`
    const [isOpen, setIsOpen] = useState(false)

    useEffect(() => {
        if (!splash.showOnce) {
            setIsOpen(true)
            return
        }

        const dismissed = window.localStorage.getItem(storageKey)
        setIsOpen(dismissed !== 'true')
    }, [splash.showOnce, storageKey])

    useEffect(() => {
        if (!isOpen) return

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && splash.dismissible) {
                closeSplash()
            }
        }

        window.addEventListener('keydown', handleKeyDown)

        return () => {
            document.body.style.overflow = previousOverflow
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [isOpen, splash.dismissible])

    function closeSplash() {
        if (splash.showOnce) {
            window.localStorage.setItem(storageKey, 'true')
        }

        setIsOpen(false)
    }

    if (!isOpen) {
        return null
    }

    const imageURL = getMediaURL(splash.image)

    return (
        <div
            aria-labelledby={titleID}
            aria-modal="true"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
            role="dialog"
        >
            <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                {splash.dismissible && (
                    <button
                        aria-label="Close announcement"
                        className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-2xl text-white transition hover:bg-black"
                        onClick={closeSplash}
                        type="button"
                    >
                        ×
                    </button>
                )}

                {imageURL && (
                    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-t-2xl">
                        <Image
                            alt={
                                typeof splash.image === 'object'
                                    ? splash.image?.alt || splash.heading
                                    : splash.heading
                            }
                            className="object-cover"
                            fill
                            priority
                            sizes="(max-width: 768px) 100vw, 896px"
                            src={imageURL}
                        />
                    </div>
                )}

                <div className="p-6 text-center md:p-10">
                    {splash.eyebrow && (
                        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em]">
                            {splash.eyebrow}
                        </p>
                    )}

                    <h2
                        className="text-3xl font-bold md:text-5xl"
                        id={titleID}
                    >
                        {splash.heading}
                    </h2>

                    {splash.message && (
                        <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-gray-700">
                            {splash.message}
                        </p>
                    )}

                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        {splash.buttonURL && (
                            <Link
                                className="rounded-full bg-black px-6 py-3 font-semibold text-white transition hover:bg-gray-800"
                                href={splash.buttonURL}
                                onClick={closeSplash}
                            >
                                {splash.buttonLabel || 'Learn More'}
                            </Link>
                        )}

                        {splash.dismissible && (
                            <button
                                className="rounded-full border border-gray-300 px-6 py-3 font-semibold transition hover:bg-gray-100"
                                onClick={closeSplash}
                                type="button"
                            >
                                Close
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}