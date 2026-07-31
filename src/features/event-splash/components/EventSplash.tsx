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
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            role="dialog"
        >
            <div className="relative max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl">
                {splash.dismissible && (
                    <button
                        aria-label="Close announcement"
                        className="absolute right-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-2xl text-white transition hover:bg-black focus:outline-none focus:ring-2 focus:ring-white"
                        onClick={closeSplash}
                        type="button"
                    >
                        ×
                    </button>
                )}

                <div className="grid max-h-[90vh] grid-cols-1 overflow-y-auto md:grid-cols-2 md:overflow-hidden">
                    {/* Left image card */}
                    <div className="relative min-h-[280px] bg-gray-100 md:min-h-[600px]">
                        {imageURL ? (
                            <>
                                <Image
                                    alt={
                                        typeof splash.image === 'object'
                                            ? splash.image?.alt || splash.heading
                                            : splash.heading
                                    }
                                    className="object-cover"
                                    fill
                                    priority
                                    sizes="(max-width: 767px) 100vw, 50vw"
                                    src={imageURL}
                                />

                                <div
                                    aria-hidden="true"
                                    className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"
                                />
                            </>
                        ) : (
                            <div className="flex h-full min-h-[280px] items-center justify-center p-8 text-center md:min-h-[600px]">
                                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">
                                    {splash.eyebrow || 'Parish Event'}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Right event card */}
                    <div className="flex max-h-[90vh] flex-col overflow-y-auto p-7 md:p-10 lg:p-12">
                        <div className="my-auto">
                            {splash.eyebrow && (
                                <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-gray-600">
                                    {splash.eyebrow}
                                </p>
                            )}

                            <h2
                                className="text-3xl font-bold leading-tight text-gray-950 md:text-4xl lg:text-5xl"
                                id={titleID}
                            >
                                {splash.heading}
                            </h2>

                            {splash.message && (
                                <p className="mt-5 text-base leading-7 text-gray-700 md:text-lg md:leading-8">
                                    {splash.message}
                                </p>
                            )}

                            <div className="mt-8 flex flex-wrap gap-3">
                                {splash.buttonURL && (
                                    <Link
                                        className="inline-flex min-h-12 items-center justify-center rounded-full bg-black px-6 py-3 font-semibold text-white transition hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                                        href={splash.buttonURL}
                                        onClick={closeSplash}
                                    >
                                        {splash.buttonLabel || 'Learn More'}
                                    </Link>
                                )}

                                {splash.dismissible && (
                                    <button
                                        className="inline-flex min-h-12 items-center justify-center rounded-full border border-gray-300 px-6 py-3 font-semibold text-gray-900 transition hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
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
            </div>
        </div>
    )
}