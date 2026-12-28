import { act, cleanup, render, renderHook } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useDocumentDimensions } from '../use-document-dimensions'

describe('useDocumentDimensions', () => {
  let width: number
  let height: number

  beforeEach(() => {
    width = 1024
    height = 768
    vi.spyOn(document.body, 'clientWidth', 'get').mockImplementation(
      () => width
    )
    vi.spyOn(document.body, 'clientHeight', 'get').mockImplementation(
      () => height
    )
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('returns initial document dimensions', () => {
    const { result } = renderHook(() => useDocumentDimensions())

    expect(result.current).toEqual({ width: 1024, height: 768 })
  })

  it('hydrates zero server dimensions with the current document dimensions', () => {
    const Probe = () => {
      const { width, height } = useDocumentDimensions()
      return <span>{`${width}x${height}`}</span>
    }
    const container = document.createElement('div')
    container.innerHTML = renderToString(<Probe />)
    document.body.appendChild(container)

    expect(container).toHaveTextContent('0x0')

    const onRecoverableError = vi.fn()
    render(<Probe />, { container, hydrate: true, onRecoverableError })

    expect(container).toHaveTextContent('1024x768')
    expect(onRecoverableError).not.toHaveBeenCalled()
  })

  it('adds resize event listener on mount', () => {
    const addEventListenerSpy = vi.spyOn(window, 'addEventListener')

    renderHook(() => useDocumentDimensions())

    expect(addEventListenerSpy).toHaveBeenCalledWith(
      'resize',
      expect.any(Function)
    )
  })

  it('removes the subscribed resize event listener on unmount', () => {
    const addEventListenerSpy = vi.spyOn(window, 'addEventListener')
    const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener')
    const { unmount } = renderHook(() => useDocumentDimensions())
    const resizeListener = addEventListenerSpy.mock.calls.find(
      ([type]) => type === 'resize'
    )?.[1]

    expect(removeEventListenerSpy).not.toHaveBeenCalled()

    unmount()

    expect(removeEventListenerSpy).toHaveBeenCalledWith(
      'resize',
      resizeListener
    )
  })

  it('updates width and height independently on window resize', () => {
    const { result } = renderHook(() => useDocumentDimensions())

    act(() => {
      width = 1280
      window.dispatchEvent(new Event('resize'))
    })

    expect(result.current).toEqual({ width: 1280, height: 768 })

    act(() => {
      height = 900
      window.dispatchEvent(new Event('resize'))
    })

    expect(result.current).toEqual({ width: 1280, height: 900 })
  })

  it('keeps the same snapshot when dimensions have not changed', () => {
    const { result } = renderHook(() => useDocumentDimensions())
    const initialDimensions = result.current

    act(() => {
      window.dispatchEvent(new Event('resize'))
    })

    expect(result.current).toBe(initialDimensions)
  })

  it('updates every subscriber on window resize', () => {
    const first = renderHook(() => useDocumentDimensions())
    const second = renderHook(() => useDocumentDimensions())

    act(() => {
      width = 1280
      height = 900
      window.dispatchEvent(new Event('resize'))
    })

    expect(first.result.current).toEqual({ width: 1280, height: 900 })
    expect(second.result.current).toEqual(first.result.current)
  })
})
