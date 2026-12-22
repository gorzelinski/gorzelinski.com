import { act, cleanup, render, renderHook } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useHeadings } from '../use-headings'

type MockObserver = {
  observe: ReturnType<typeof vi.fn>
  unobserve: ReturnType<typeof vi.fn>
  disconnect: ReturnType<typeof vi.fn>
  trigger: (entries: IntersectionObserverEntry[]) => void
}

const createHeading = (tag: 'h2' | 'h3' | 'h4', id: string) => {
  const el = document.createElement(tag)

  el.setAttribute('id', id)

  return el
}

const createTestSetup = () => {
  const article = document.createElement('article')
  document.body.appendChild(article)

  const observeMock = vi.fn()
  const unobserveMock = vi.fn()

  const observerMock = vi.fn(function (
    this: MockObserver,
    cb: IntersectionObserverCallback
  ) {
    this.observe = observeMock
    this.unobserve = unobserveMock
    this.disconnect = vi.fn()
    this.trigger = (entries: IntersectionObserverEntry[]) =>
      cb(entries, this as unknown as IntersectionObserver)
  })

  vi.stubGlobal('IntersectionObserver', observerMock)

  return {
    article,
    observerMock: observerMock as unknown as typeof IntersectionObserver & {
      mock: { instances: MockObserver[] }
    },
    observeMock,
    unobserveMock
  }
}

describe('useHeadings', () => {
  afterEach(() => {
    cleanup()
    document.body.innerHTML = ''
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    vi.clearAllMocks()
  })

  describe('detection', () => {
    it('returns empty tocTree and null activeID when no headings exist', () => {
      createTestSetup()

      const { result } = renderHook(() => useHeadings())

      expect(result.current.tocTree).toEqual([])
      expect(result.current.activeID).toBeNull()
    })

    it('detects headings and sets first heading as activeID', () => {
      const { article } = createTestSetup()

      const h2 = createHeading('h2', 'foo')
      const h3 = createHeading('h3', 'bar')

      article.appendChild(h2)
      article.appendChild(h3)

      const { result } = renderHook(() => useHeadings())

      expect(result.current.tocTree.length).toBe(1)
      expect(result.current.tocTree[0].heading.id).toBe('foo')
      expect(result.current.tocTree[0].children.length).toBe(1)
      expect(result.current.tocTree[0].children[0].heading.id).toBe('bar')
      expect(result.current.activeID).toBe('foo')
    })

    it('detects different heading levels (h2, h3, h4)', () => {
      const { article } = createTestSetup()

      const h2 = createHeading('h2', 'h2-heading')
      const h3 = createHeading('h3', 'h3-heading')
      const h4 = createHeading('h4', 'h4-heading')

      article.appendChild(h2)
      article.appendChild(h3)
      article.appendChild(h4)

      const { result } = renderHook(() => useHeadings())

      expect(result.current.tocTree.length).toBe(1)
      expect(result.current.tocTree[0].heading.id).toBe('h2-heading')
      expect(result.current.tocTree[0].children.length).toBe(1)
      expect(result.current.tocTree[0].children[0].heading.id).toBe(
        'h3-heading'
      )
      expect(result.current.tocTree[0].children[0].children.length).toBe(1)
      expect(result.current.tocTree[0].children[0].children[0].heading.id).toBe(
        'h4-heading'
      )
      expect(result.current.activeID).toBe('h2-heading')
    })

    it('only detects headings inside article element', () => {
      const { article } = createTestSetup()

      const h2Inside = createHeading('h2', 'inside')
      const h2Outside = createHeading('h2', 'outside')

      article.appendChild(h2Inside)
      document.body.appendChild(h2Outside)

      const { result } = renderHook(() => useHeadings())

      expect(result.current.tocTree.length).toBe(1)
      expect(result.current.tocTree[0].heading.id).toBe('inside')
      expect(result.current.activeID).toBe('inside')
    })

    it('handles headings not found in DOM gracefully', () => {
      const { article } = createTestSetup()

      const h2 = createHeading('h2', 'foo')

      article.appendChild(h2)
      document.getElementById = vi.fn(() => null)

      const { result } = renderHook(() => useHeadings())

      expect(result.current.tocTree.length).toBe(1)
      expect(result.current.tocTree[0].heading.id).toBe('foo')
      expect(result.current.activeID).toBe('foo')
    })

    it('skips unsupported heading tags when building tocTree', () => {
      createTestSetup()

      const h2 = createHeading('h2', 'foo')
      const h3 = createHeading('h3', 'bar')
      const h5 = document.createElement('h5')
      h5.id = 'baz'

      vi.spyOn(document, 'querySelectorAll').mockImplementation(
        () => [h2, h5, h3] as unknown as NodeListOf<Element>
      )

      const { result } = renderHook(() => useHeadings())

      expect(result.current.tocTree.length).toBe(1)
      expect(result.current.tocTree[0].heading.id).toBe('foo')
      expect(result.current.tocTree[0].children.length).toBe(1)
      expect(result.current.tocTree[0].children[0].heading.id).toBe('bar')
      expect(result.current.activeID).toBe('foo')
    })

    it('creates a new root when heading level decreases (pops stack)', () => {
      const { article } = createTestSetup()

      const h2a = createHeading('h2', 'foo')
      const h3 = createHeading('h3', 'bar')
      const h2b = createHeading('h2', 'baz')

      article.appendChild(h2a)
      article.appendChild(h3)
      article.appendChild(h2b)

      const { result } = renderHook(() => useHeadings())

      expect(result.current.tocTree.length).toBe(2)
      expect(result.current.tocTree[0].heading.id).toBe('foo')
      expect(result.current.tocTree[0].children.length).toBe(1)
      expect(result.current.tocTree[0].children[0].heading.id).toBe('bar')
      expect(result.current.tocTree[1].heading.id).toBe('baz')
    })
  })

  describe('intersection and scroll direction', () => {
    it('updates activeID when a heading becomes intersecting', () => {
      const { article, observerMock } = createTestSetup()

      const h2 = createHeading('h2', 'foo')
      const h3 = createHeading('h3', 'bar')

      article.appendChild(h2)
      article.appendChild(h3)

      document.getElementById = vi.fn((id) =>
        id === 'foo' ? h2 : id === 'bar' ? h3 : null
      )

      const { result } = renderHook(() => useHeadings())
      const observer = observerMock.mock.instances[0]

      act(() => {
        observer.trigger([
          {
            target: h3,
            isIntersecting: true,
            intersectionRatio: 1,
            boundingClientRect: {} as DOMRectReadOnly,
            rootBounds: {} as DOMRectReadOnly,
            intersectionRect: {} as DOMRectReadOnly,
            time: 0
          }
        ])
      })

      expect(result.current.activeID).toBe('bar')
    })

    it('updates activeID to previous heading when scrolling up and current leaves view', async () => {
      const { article, observerMock } = createTestSetup()

      const h2 = createHeading('h2', 'foo')
      const h3 = createHeading('h3', 'bar')

      article.appendChild(h2)
      article.appendChild(h3)

      document.getElementById = vi.fn((id) =>
        id === 'foo' ? h2 : id === 'bar' ? h3 : null
      )

      const { result } = renderHook(() => useHeadings())
      const observer = observerMock.mock.instances[0]

      window.scrollY = 100

      await act(async () => {
        observer.trigger([
          {
            target: h3,
            isIntersecting: true,
            intersectionRatio: 1,
            boundingClientRect: {} as DOMRectReadOnly,
            rootBounds: {} as DOMRectReadOnly,
            intersectionRect: {} as DOMRectReadOnly,
            time: 0
          }
        ])
        await Promise.resolve()
      })

      expect(result.current.activeID).toBe('bar')

      window.scrollY = 50

      await act(async () => {
        observer.trigger([
          {
            target: h3,
            isIntersecting: false,
            intersectionRatio: 0,
            boundingClientRect: {} as DOMRectReadOnly,
            rootBounds: {} as DOMRectReadOnly,
            intersectionRect: {} as DOMRectReadOnly,
            time: 0
          }
        ])
        await Promise.resolve()
      })

      expect(result.current.activeID).toBe('foo')
    })

    it('does not update activeID when scrolling up and no previous heading exists', async () => {
      const { article, observerMock } = createTestSetup()

      const h2 = createHeading('h2', 'foo')

      article.appendChild(h2)
      document.getElementById = vi.fn((id) => (id === 'foo' ? h2 : null))

      const { result } = renderHook(() => useHeadings())
      const observer = observerMock.mock.instances[0]

      window.scrollY = 100

      await act(async () => {
        observer.trigger([
          {
            target: h2,
            isIntersecting: true,
            intersectionRatio: 1,
            boundingClientRect: {} as DOMRectReadOnly,
            rootBounds: {} as DOMRectReadOnly,
            intersectionRect: {} as DOMRectReadOnly,
            time: 0
          }
        ])
        await Promise.resolve()
      })

      expect(result.current.activeID).toBe('foo')

      window.scrollY = 50

      await act(async () => {
        observer.trigger([
          {
            target: h2,
            isIntersecting: false,
            intersectionRatio: 0,
            boundingClientRect: {} as DOMRectReadOnly,
            rootBounds: {} as DOMRectReadOnly,
            intersectionRect: {} as DOMRectReadOnly,
            time: 0
          }
        ])
        await Promise.resolve()
      })

      expect(result.current.activeID).toBe('foo')
    })

    it('does not update activeID when scrolling down and heading leaves view', async () => {
      const { article, observerMock } = createTestSetup()

      const h2 = createHeading('h2', 'foo')
      const h3 = createHeading('h3', 'bar')

      article.appendChild(h2)
      article.appendChild(h3)

      document.getElementById = vi.fn((id) =>
        id === 'foo' ? h2 : id === 'bar' ? h3 : null
      )

      const { result } = renderHook(() => useHeadings())
      const observer = observerMock.mock.instances[0]

      window.scrollY = 100

      await act(async () => {
        observer.trigger([
          {
            target: h3,
            isIntersecting: true,
            intersectionRatio: 1,
            boundingClientRect: {} as DOMRectReadOnly,
            rootBounds: {} as DOMRectReadOnly,
            intersectionRect: {} as DOMRectReadOnly,
            time: 0
          }
        ])
        await Promise.resolve()
      })

      expect(result.current.activeID).toBe('bar')

      window.scrollY = 150

      await act(async () => {
        observer.trigger([
          {
            target: h3,
            isIntersecting: false,
            intersectionRatio: 0,
            boundingClientRect: {} as DOMRectReadOnly,
            rootBounds: {} as DOMRectReadOnly,
            intersectionRect: {} as DOMRectReadOnly,
            time: 0
          }
        ])
        await Promise.resolve()
      })

      expect(result.current.activeID).toBe('bar')
    })
  })

  describe('lifecycle', () => {
    it('hydrates an empty server snapshot with the article headings', () => {
      const { article, observeMock } = createTestSetup()
      article.appendChild(createHeading('h2', 'foo'))

      const Probe = () => {
        const { tocTree, activeID } = useHeadings()
        return <span>{`${tocTree.length}:${activeID ?? 'none'}`}</span>
      }
      const container = document.createElement('div')
      container.innerHTML = renderToString(<Probe />)
      document.body.appendChild(container)

      expect(container).toHaveTextContent('0:none')
      expect(observeMock).not.toHaveBeenCalled()

      const onRecoverableError = vi.fn()
      render(<Probe />, { container, hydrate: true, onRecoverableError })

      expect(container).toHaveTextContent('1:foo')
      expect(onRecoverableError).not.toHaveBeenCalled()
    })

    it('reads the new article headings after remounting', () => {
      const { article } = createTestSetup()
      article.appendChild(createHeading('h2', 'first'))

      const first = renderHook(() => useHeadings())
      expect(first.result.current.activeID).toBe('first')
      first.unmount()

      article.replaceChildren(createHeading('h2', 'second'))
      const second = renderHook(() => useHeadings())

      expect(second.result.current.activeID).toBe('second')
      expect(second.result.current.tocTree[0].heading.id).toBe('second')
    })

    it('preserves the snapshot when an intersection does not change the active heading', () => {
      const { article, observerMock } = createTestSetup()
      const heading = createHeading('h2', 'foo')
      article.appendChild(heading)

      const { result } = renderHook(() => useHeadings())
      const initialSnapshot = result.current

      act(() => {
        observerMock.mock.instances[0].trigger([
          {
            target: heading,
            isIntersecting: true,
            intersectionRatio: 1,
            boundingClientRect: {} as DOMRectReadOnly,
            rootBounds: {} as DOMRectReadOnly,
            intersectionRect: {} as DOMRectReadOnly,
            time: 0
          }
        ])
      })

      expect(result.current).toBe(initialSnapshot)
    })

    it('observes and unobserves headings on mount and unmount', () => {
      const { article, observeMock, unobserveMock } = createTestSetup()

      const h2 = createHeading('h2', 'foo')
      const h3 = createHeading('h3', 'bar')

      article.appendChild(h2)
      article.appendChild(h3)

      document.getElementById = vi.fn((id) =>
        id === 'foo' ? h2 : id === 'bar' ? h3 : null
      )

      const { unmount } = renderHook(() => useHeadings())

      expect(observeMock).toHaveBeenCalledTimes(2)

      unmount()

      expect(unobserveMock).toHaveBeenCalledTimes(2)
    })

    it('handles missing elements gracefully during cleanup', () => {
      const { article, observeMock, unobserveMock } = createTestSetup()

      const h2 = createHeading('h2', 'foo')
      const h3 = createHeading('h3', 'bar')

      article.appendChild(h2)
      article.appendChild(h3)

      const { unmount } = renderHook(() => useHeadings())

      expect(observeMock).toHaveBeenCalledTimes(2)

      const getElementByIdSpy = vi.spyOn(document, 'getElementById')
      getElementByIdSpy.mockImplementation(() => null)

      unmount()

      expect(unobserveMock).toHaveBeenCalledTimes(0)
    })
  })
})
