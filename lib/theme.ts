import type { Theme, ThemePreference } from '@/types'

import { THEME } from '@/constants'

export function isTheme(theme: string | null): theme is Theme {
  return theme === 'light' || theme === 'dark'
}

export function getStoredTheme(): Theme | null {
  try {
    const theme = localStorage.getItem(THEME.storageKey)
    return isTheme(theme) ? theme : null
  } catch {
    return null
  }
}

export function setThemeAttribute(theme: Theme | null) {
  if (theme) document.documentElement.setAttribute(THEME.attribute, theme)
  else document.documentElement.removeAttribute(THEME.attribute)
}

export function saveTheme(preference: ThemePreference): boolean {
  const theme = preference === 'system' ? null : preference
  let isSaved = true

  try {
    if (theme) localStorage.setItem(THEME.storageKey, theme)
    else localStorage.removeItem(THEME.storageKey)
  } catch {
    isSaved = false
  }

  setThemeAttribute(theme)
  return isSaved
}

export function hslToRgb(hsl: string) {
  let [h, s, l] = hsl
    .replace('hsl(', '')
    .replace(')', '')
    .replace(/,/g, '')
    .replace(/%/g, '')
    .split(' ')
    .map((string) => Number(string))

  if (typeof h !== 'number' || typeof s !== 'number' || typeof l !== 'number') {
    throw new TypeError(
      'The parameter is not a correct HSL string: hsl(h, s, l)'
    )
  }

  if (h < 0 || h > 360) {
    throw new RangeError('The hue value must be in the range 0 - 360')
  }

  if (s < 0 || s > 100) {
    throw new RangeError('The saturation value must be in the range 0 - 100%')
  }

  if (l < 0 || l > 100) {
    throw new RangeError('The lightness value must be in the range 0 - 100%')
  }

  s /= 100
  l /= 100

  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))

  let r, g, b

  r = f(0)
  g = f(8)
  b = f(4)

  const rgb = `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`
  return rgb
}
