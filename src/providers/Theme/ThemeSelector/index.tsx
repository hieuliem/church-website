'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import React, { useState } from 'react'

import type { Theme } from './types'

import { useTheme } from '..'
import { themeLocalStorageKey } from './types'

type ThemePreference = Theme | 'auto'

function getInitialThemePreference(): ThemePreference {
  if (typeof window === 'undefined') {
    return 'auto'
  }

  const preference = window.localStorage.getItem(themeLocalStorageKey)

  if (preference === 'light' || preference === 'dark') {
    return preference
  }

  return 'auto'
}

export const ThemeSelector: React.FC = () => {
  const { setTheme } = useTheme()
  const [value, setValue] = useState<ThemePreference>(
    getInitialThemePreference,
  )

  const onThemeChange = (themeToSet: ThemePreference) => {
    setTheme(themeToSet === 'auto' ? null : themeToSet)
    setValue(themeToSet)
  }

  return (
    <Select onValueChange={onThemeChange} value={value}>
      <SelectTrigger
        aria-label="Select a theme"
        className="w-auto gap-2 border-none bg-transparent pl-0 md:pl-3"
      >
        <SelectValue placeholder="Theme" />
      </SelectTrigger>

      <SelectContent>
        <SelectItem value="auto">Auto</SelectItem>
        <SelectItem value="light">Light</SelectItem>
        <SelectItem value="dark">Dark</SelectItem>
      </SelectContent>
    </Select>
  )
}