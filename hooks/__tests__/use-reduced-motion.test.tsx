import { act, cleanup, render, renderHook } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useReducedMotion } from '../use-reduced-motion'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

class MockMediaQueryList extends EventTarget {
  constructor(
    public media: string,
    public matches: boolean
  ) {
    super()
  }
}

describe('useReducedMotion', () => {
  let matches: boolean
  let mediaQueries: MockMediaQueryList[]
  let matchMediaMock: ReturnType<typeof vi.fn>

  function changePreference(nextMatches: boolean) {
    matches = nextMatches
    act(() => {
      for (const mediaQuery of [...mediaQueries]) {
        mediaQuery.matches = nextMatches
        mediaQuery.dispatchEvent(new Event('change'))
      }
    })
  }

  beforeEach(() => {
    matches = false
    mediaQueries = []
    matchMediaMock = vi.fn((query: string) => {
      const mediaQuery = new MockMediaQueryList(query, matches)
      mediaQueries.push(mediaQuery)
      return mediaQuery
    })
    vi.stubGlobal('matchMedia', matchMediaMock)
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('reads the current preference', () => {
    matches = true
    const { result } = renderHook(() => useReducedMotion())

    expect(result.current).toBe(true)
    expect(matchMediaMock).toHaveBeenCalledWith(reducedMotionQuery)
  })

  it('returns false when reduced motion is not preferred', () => {
    const { result } = renderHook(() => useReducedMotion())

    expect(result.current).toBe(false)
  })

  it('uses the server snapshot during hydration before reading the preference', () => {
    matches = true
    const Probe = () => <span>{String(useReducedMotion())}</span>
    const container = document.createElement('div')
    container.innerHTML = renderToString(<Probe />)
    document.body.appendChild(container)

    expect(container).toHaveTextContent('false')
    expect(matchMediaMock).not.toHaveBeenCalled()

    const onRecoverableError = vi.fn()
    render(<Probe />, { container, hydrate: true, onRecoverableError })

    expect(container).toHaveTextContent('true')
    expect(onRecoverableError).not.toHaveBeenCalled()
  })

  it('updates all subscribers when the preference changes in either direction', () => {
    const first = renderHook(() => useReducedMotion())
    const second = renderHook(() => useReducedMotion())

    changePreference(true)
    expect(first.result.current).toBe(true)
    expect(second.result.current).toBe(true)

    first.unmount()
    changePreference(false)
    expect(second.result.current).toBe(false)
  })

  it('removes the subscribed listener on unmount', () => {
    const addEventListenerSpy = vi.spyOn(
      MockMediaQueryList.prototype,
      'addEventListener'
    )
    const removeEventListenerSpy = vi.spyOn(
      MockMediaQueryList.prototype,
      'removeEventListener'
    )
    const { unmount } = renderHook(() => useReducedMotion())
    const subscription = addEventListenerSpy.mock.instances[0]
    const listener = addEventListenerSpy.mock.calls[0][1]

    if (!(subscription instanceof MockMediaQueryList)) {
      throw new Error('Expected a media query subscription')
    }

    expect(addEventListenerSpy).toHaveBeenCalledWith('change', listener)
    expect(subscription.media).toBe(reducedMotionQuery)

    unmount()

    expect(removeEventListenerSpy).toHaveBeenCalledWith('change', listener)
    expect(removeEventListenerSpy.mock.instances[0]).toBe(subscription)
  })
})
