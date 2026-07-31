'use client'

import { useEffect, useRef } from 'react'

type UseClickableCardArgs = {
  external?: boolean
  newTab?: boolean
}

export default function useClickableCard({
  external = false,
  newTab = false,
}: UseClickableCardArgs = {}) {
  const cardRef = useRef<HTMLElement>(null)
  const linkRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    const cardElement = cardRef.current
    const linkElement = linkRef.current

    if (!cardElement || !linkElement) {
      return
    }

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement

      if (target.closest('a, button, input, select, textarea')) {
        return
      }

      const href = linkElement.href

      if (!href) {
        return
      }

      if (external || newTab) {
        window.open(href, '_blank', 'noopener,noreferrer')
        return
      }

      linkElement.click()
    }

    cardElement.addEventListener('click', handleClick)

    return () => {
      cardElement.removeEventListener('click', handleClick)
    }
  }, [external, newTab])

  return {
    cardRef,
    linkRef,
  }
}
