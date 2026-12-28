import { useSyncExternalStore } from 'react'

const initialDimensions = { width: 0, height: 0 }

let cachedDimensions = initialDimensions

function subscribe(onChange: () => void) {
  window.addEventListener('resize', onChange)
  return () => {
    window.removeEventListener('resize', onChange)
  }
}

function getSnapshot() {
  const width = document.body.clientWidth
  const height = document.body.clientHeight

  if (width !== cachedDimensions.width || height !== cachedDimensions.height) {
    cachedDimensions = { width, height }
  }

  return cachedDimensions
}

function getServerSnapshot() {
  return initialDimensions
}

export function useDocumentDimensions() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
