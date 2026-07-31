'use client'

import React, { createContext, use, useCallback, useEffect, useState } from 'react'

import type { Theme, ThemeContextType } from './types'

import { defaultTheme, getImplicitPreference, themeLocalStorageKey } from './shared'
import { themeIsValid } from './types'

const initialContext: ThemeContextType = {
  setTheme: () => null,
  theme: undefined,
}

const ThemeContext = createContext(initialContext)

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') {
    return defaultTheme
  }

  const documentTheme = document.documentElement.getAttribute('data-theme')

  if (themeIsValid(documentTheme)) {
    return documentTheme
  }

  const savedPreference = window.localStorage.getItem(themeLocalStorageKey)

  if (themeIsValid(savedPreference)) {
    return savedPreference
  }

  return getImplicitPreference() ?? defaultTheme
}

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const setTheme = useCallback((themeToSet: Theme | null) => {
    if (themeToSet === null) {
      window.localStorage.removeItem(themeLocalStorageKey)

      const implicitPreference = getImplicitPreference() ?? defaultTheme
      setThemeState(implicitPreference)

      return
    }

    window.localStorage.setItem(themeLocalStorageKey, themeToSet)
    setThemeState(themeToSet)
  }, [])

  return (
    <ThemeContext value={{ setTheme, theme }}>
      {children}
    </ThemeContext>
  )
}

export const useTheme = (): ThemeContextType => use(ThemeContext)