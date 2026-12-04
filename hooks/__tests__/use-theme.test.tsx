import { act, cleanup, renderHook } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useTheme } from '../use-theme'

const getAttribute = () =>
  document.documentElement.getAttribute('data-color-mode')

const dispatchStorage = (key: string | null) => {
  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key }))
  })
}

describe('useTheme', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    const { result } = renderHook(() => useTheme())
    act(() => {
      result.current.setTheme('system')
    })
    cleanup()
    localStorage.clear()
    document.documentElement.removeAttribute('data-color-mode')
  })

  it('returns system when nothing is stored', () => {
    const { result } = renderHook(() => useTheme())

    expect(result.current.theme).toBe('system')
  })

  it('returns the stored theme', () => {
    localStorage.setItem('theme', 'dark')

    const { result } = renderHook(() => useTheme())

    expect(result.current.theme).toBe('dark')
  })

  it('returns null on the server', () => {
    const Probe = () => <>{String(useTheme().theme)}</>

    expect(renderToString(<Probe />)).toBe('null')
  })

  it('stores an explicit theme and sets the attribute', () => {
    const { result } = renderHook(() => useTheme())

    act(() => {
      result.current.setTheme('dark')
    })

    expect(result.current.theme).toBe('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
    expect(getAttribute()).toBe('dark')
  })

  it('clears the stored theme and the attribute for system', () => {
    const { result } = renderHook(() => useTheme())

    act(() => {
      result.current.setTheme('light')
    })
    act(() => {
      result.current.setTheme('system')
    })

    expect(result.current.theme).toBe('system')
    expect(localStorage.getItem('theme')).toBeNull()
    expect(getAttribute()).toBeNull()
  })

  it('keeps the selected theme when localStorage writes fail', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('QuotaExceededError')
    })
    const { result } = renderHook(() => useTheme())

    act(() => {
      result.current.setTheme('dark')
    })

    expect(result.current.theme).toBe('dark')
    expect(localStorage.getItem('theme')).toBeNull()
    expect(getAttribute()).toBe('dark')
  })

  it('keeps the selected theme after remounting when writes fail', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('QuotaExceededError')
    })
    const first = renderHook(() => useTheme())

    act(() => {
      first.result.current.setTheme('dark')
    })
    first.unmount()

    const { result } = renderHook(() => useTheme())

    expect(result.current.theme).toBe('dark')
    expect(getAttribute()).toBe('dark')
  })

  it('updates every subscriber when the theme changes', () => {
    const first = renderHook(() => useTheme())
    const second = renderHook(() => useTheme())

    act(() => {
      first.result.current.setTheme('dark')
    })

    expect(second.result.current.theme).toBe('dark')
  })

  it('syncs a change made in another tab', () => {
    const { result } = renderHook(() => useTheme())

    localStorage.setItem('theme', 'light')
    dispatchStorage('theme')

    expect(result.current.theme).toBe('light')
    expect(getAttribute()).toBe('light')

    localStorage.removeItem('theme')
    dispatchStorage('theme')

    expect(result.current.theme).toBe('system')
    expect(getAttribute()).toBeNull()
  })

  it('ignores storage events for other keys', () => {
    renderHook(() => useTheme())

    document.documentElement.setAttribute('data-color-mode', 'dark')
    dispatchStorage('locale')

    expect(getAttribute()).toBe('dark')
  })

  it('stops listening after unmount', () => {
    const { result, unmount } = renderHook(() => useTheme())

    unmount()
    localStorage.setItem('theme', 'dark')
    dispatchStorage('theme')

    expect(result.current.theme).toBe('system')
    expect(getAttribute()).toBeNull()
  })
})
