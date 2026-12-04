import type { ThemePreference } from '@/types'

import { useSyncExternalStore } from 'react'

import { THEME } from '@/constants'
import { getStoredTheme, saveTheme, setThemeAttribute } from '@/lib'

const listeners = new Set<() => void>()

let unsavedPreference: ThemePreference | null = null

function subscribe(onChange: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== THEME.storageKey) return

    unsavedPreference = null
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
  return unsavedPreference ?? getStoredTheme() ?? 'system'
}

function getServerSnapshot() {
  return null
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const setTheme = (nextPreference: ThemePreference) => {
    unsavedPreference = saveTheme(nextPreference) ? null : nextPreference
    listeners.forEach((listener) => listener())
  }

  return { theme, setTheme }
}
