'use client'

import { useEffect, useState } from 'react'
import type { EventSplash as EventSplashData } from '@/payload-types'
import { EventSplash } from './EventSplash'

/** Evaluate time in the browser so a cached page cannot freeze a splash schedule. */
export function ScheduledEventSplash({ splashes }: { splashes: EventSplashData[] }) {
  const [active, setActive] = useState<EventSplashData | null>(null)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const update = () => {
      const now = Date.now()
      setActive(
        splashes.find(
          (splash) => Date.parse(splash.startsAt) <= now && Date.parse(splash.endsAt) >= now,
        ) ?? null,
      )
      const boundaries = splashes
        .flatMap((splash) => [Date.parse(splash.startsAt), Date.parse(splash.endsAt) + 1])
        .filter((time) => time > now)
      clearTimeout(timer)
      // Recheck after sleep/focus and cap long timers to avoid browser overflow.
      timer = setTimeout(update, Math.min(60_000, ...boundaries.map((time) => time - now)))
    }
    update()
    window.addEventListener('focus', update)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('focus', update)
    }
  }, [splashes])

  return active ? <EventSplash key={active.id} splash={active} /> : null
}
