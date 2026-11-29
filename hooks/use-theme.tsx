import type { ThemePreference } from '@/types'

import { useSyncExternalStore } from 'react'

import { THEME } from '@/constants'
import { getStoredTheme, saveTheme, setThemeAttribute } from '@/lib'

const listeners = new Set<() => void>()

function subscribe(onChange: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== THEME.storageKey) return

    setThemeAttribute(getStoredTheme())
    onChange()
  }

  listeners.add(onChange)
  window.addEventListener('storage', handleStorage)

  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', handleStorage)
  }
}

function getSnapshot(): ThemePreference {
  return getStoredTheme() ?? 'system'
}

function getServerSnapshot() {
  return null
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const setTheme = (preference: ThemePreference) => {
    saveTheme(preference)
    listeners.forEach((listener) => listener())
  }

  return { theme, setTheme }
}
