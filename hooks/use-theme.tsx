import type { ThemePreference } from '@/types'

import { useSyncExternalStore } from 'react'

import { THEME } from '@/constants'
import { getStoredTheme, saveTheme, setThemeAttribute } from '@/lib'

const listeners = new Set<() => void>()

let preference: ThemePreference | null = null

function readStoredPreference(): ThemePreference {
  return getStoredTheme() ?? 'system'
}

function subscribe(onChange: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== THEME.storageKey) return

    preference = readStoredPreference()
    setThemeAttribute(getStoredTheme())
    onChange()
  }

  listeners.add(onChange)
  window.addEventListener('storage', handleStorage)

  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', handleStorage)

    if (listeners.size === 0) preference = null
  }
}

function getSnapshot(): ThemePreference {
  preference ??= readStoredPreference()
  return preference
}

function getServerSnapshot() {
  return null
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const setTheme = (nextPreference: ThemePreference) => {
    preference = nextPreference
    saveTheme(nextPreference)
    listeners.forEach((listener) => listener())
  }

  return { theme, setTheme }
}
