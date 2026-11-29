import { afterEach, describe, expect, it } from 'vitest'

import {
  getStoredTheme,
  hslToRgb,
  isTheme,
  saveTheme,
  setThemeAttribute
} from '../theme'

describe('theme', () => {
  afterEach(() => {
    localStorage.clear()
    document.documentElement.removeAttribute('data-color-mode')
  })

  describe('isTheme()', () => {
    it('accepts light and dark', () => {
      expect(isTheme('light')).toBe(true)
      expect(isTheme('dark')).toBe(true)
    })

    it('rejects other values', () => {
      expect(isTheme('system')).toBe(false)
      expect(isTheme(null)).toBe(false)
    })
  })

  describe('getStoredTheme()', () => {
    it('returns the stored theme', () => {
      localStorage.setItem('theme', 'dark')

      expect(getStoredTheme()).toBe('dark')
    })

    it('returns null when nothing or an invalid value is stored', () => {
      expect(getStoredTheme()).toBeNull()

      localStorage.setItem('theme', 'wrong')

      expect(getStoredTheme()).toBeNull()
    })
  })

  describe('setThemeAttribute()', () => {
    it('sets the theme attribute on the html element', () => {
      setThemeAttribute('light')

      expect(document.documentElement.getAttribute('data-color-mode')).toBe(
        'light'
      )
    })

    it('removes the theme attribute for null', () => {
      setThemeAttribute('dark')
      setThemeAttribute(null)

      expect(document.documentElement.hasAttribute('data-color-mode')).toBe(
        false
      )
    })
  })

  describe('saveTheme()', () => {
    it('stores an explicit theme and sets the attribute', () => {
      saveTheme('dark')

      expect(localStorage.getItem('theme')).toBe('dark')
      expect(document.documentElement.getAttribute('data-color-mode')).toBe(
        'dark'
      )
    })

    it('clears the stored theme and the attribute for system', () => {
      saveTheme('light')
      saveTheme('system')

      expect(localStorage.getItem('theme')).toBeNull()
      expect(document.documentElement.hasAttribute('data-color-mode')).toBe(
        false
      )
    })
  })

  describe('hslToRgb()', () => {
    it('converts an HSL string to an RGB string', () => {
      expect(hslToRgb('hsl(208, 7%, 100%)')).toBe('rgb(255, 255, 255)')
      expect(hslToRgb('hsl(208, 7%, 98%)')).toBe('rgb(250, 250, 250)')
      expect(hslToRgb('hsl(208, 7%, 42%)')).toBe('rgb(100, 108, 115)')
      expect(hslToRgb('hsl(210, 100%, 54%)')).toBe('rgb(20, 138, 255)')
      expect(hslToRgb('hsl(208, 7%, 0%)')).toBe('rgb(0, 0, 0)')
    })

    it('throws an error if the string is incorrect', () => {
      expect(() => hslToRgb('something')).toThrow(TypeError)
    })

    it('throws an error if the hue value is incorrect', () => {
      expect(() => hslToRgb('hsl(361, 100%, 100%)')).toThrow(RangeError)
    })

    it('throws an error if the saturation value is incorrect', () => {
      expect(() => hslToRgb('hsl(100, -100%, 100%)')).toThrow(RangeError)
    })

    it('throws an error if the lightness value is incorrect', () => {
      expect(() => hslToRgb('hsl(100, 100%, 101%)')).toThrow(RangeError)
    })
  })
})
