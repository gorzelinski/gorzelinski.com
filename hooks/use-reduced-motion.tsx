import { useSyncExternalStore } from 'react'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  const mediaQueryList = window.matchMedia(reducedMotionQuery)
  mediaQueryList.addEventListener('change', onChange)
  return () => {
    mediaQueryList.removeEventListener('change', onChange)
  }
}

function getSnapshot() {
  return window.matchMedia(reducedMotionQuery).matches
}

function getServerSnapshot() {
  return false
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
