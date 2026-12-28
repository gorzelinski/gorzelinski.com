import type { TocHeadingNode } from '@/types'

import { act, cleanup, render, renderHook } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useHeadings } from '../use-headings'

const nodes: TocHeadingNode[] = [
  {
    id: 'foo',
    text: 'Foo',
    children: [{ id: 'bar', text: 'Bar', children: [] }]
  }
]
const observers: MockIntersectionObserver[] = []

class MockIntersectionObserver implements IntersectionObserver {
  readonly root = null
  readonly rootMargin = '0px 0px -90% 0px'
  readonly scrollMargin = '0px'
  readonly thresholds = [0]
  observe = vi.fn()
  unobserve = vi.fn()
  disconnect = vi.fn()
  takeRecords = vi.fn(() => [])

  constructor(private callback: IntersectionObserverCallback) {
    observers.push(this)
  }

  trigger(target: Element, isIntersecting: boolean) {
    this.callback(
      [
        {
          target,
          isIntersecting,
          intersectionRatio: isIntersecting ? 1 : 0,
          boundingClientRect: target.getBoundingClientRect(),
          rootBounds: null,
          intersectionRect: target.getBoundingClientRect(),
          time: 0
        }
      ],
      this
    )
  }
}

function createArticle() {
  const article = document.createElement('article')
  const first = document.createElement('h2')
  first.id = 'foo'
  const second = document.createElement('h3')
  second.id = 'bar'
  article.append(first, second)
  document.body.appendChild(article)

  return { article, first, second }
}

describe('useHeadings', () => {
  beforeEach(() => {
    observers.length = 0
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
    vi.stubGlobal('scrollY', 0)
  })

  afterEach(() => {
    cleanup()
    document.body.innerHTML = ''
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('returns null without headings and does not create an observer', () => {
    const { result } = renderHook(() => useHeadings([]))

    expect(result.current.activeID).toBeNull()
    expect(observers).toHaveLength(0)
  })

  it('observes nested supplied headings but ignores unrelated headings', () => {
    const { article, first, second } = createArticle()
    article.appendChild(document.createElement('h4')).id = 'unrelated'

    const { result } = renderHook(() => useHeadings(nodes))

    expect(result.current.activeID).toBe('foo')
    expect(observers[0].observe).toHaveBeenCalledTimes(2)
    expect(observers[0].observe).toHaveBeenCalledWith(first)
    expect(observers[0].observe).toHaveBeenCalledWith(second)
  })

  it('renders the same initial active heading on the server and during hydration', () => {
    createArticle()
    const Probe = () => <span>{useHeadings(nodes).activeID}</span>
    const container = document.createElement('div')
    container.innerHTML = renderToString(<Probe />)
    document.body.appendChild(container)

    expect(container).toHaveTextContent('foo')
    expect(observers).toHaveLength(0)

    const onRecoverableError = vi.fn()
    render(<Probe />, { container, hydrate: true, onRecoverableError })

    expect(container).toHaveTextContent('foo')
    expect(observers).toHaveLength(1)
    expect(onRecoverableError).not.toHaveBeenCalled()
  })

  it('updates the active heading when it intersects', () => {
    const { second } = createArticle()
    const { result } = renderHook(() => useHeadings(nodes))

    act(() => observers[0].trigger(second, true))

    expect(result.current.activeID).toBe('bar')
    expect(observers).toHaveLength(1)
  })

  it('selects the previous heading when scrolling up past the active heading', () => {
    const { second } = createArticle()
    const { result } = renderHook(() => useHeadings(nodes))

    act(() => {
      window.scrollY = 100
      observers[0].trigger(second, true)
    })
    expect(result.current.activeID).toBe('bar')

    act(() => {
      window.scrollY = 50
      observers[0].trigger(second, false)
    })
    expect(result.current.activeID).toBe('foo')
  })

  it('keeps the active heading when scrolling down out of view', () => {
    const { second } = createArticle()
    const { result } = renderHook(() => useHeadings(nodes))

    act(() => {
      window.scrollY = 100
      observers[0].trigger(second, true)
    })
    act(() => {
      window.scrollY = 150
      observers[0].trigger(second, false)
    })

    expect(result.current.activeID).toBe('bar')
  })

  it('keeps the first heading active when scrolling up out of view', () => {
    const { first } = createArticle()
    const { result } = renderHook(() => useHeadings(nodes))

    act(() => {
      window.scrollY = 100
      observers[0].trigger(first, true)
    })
    act(() => {
      window.scrollY = 50
      observers[0].trigger(first, false)
    })

    expect(result.current.activeID).toBe('foo')
  })

  it('handles missing DOM headings without creating an observer', () => {
    const { result } = renderHook(() => useHeadings(nodes))

    expect(result.current.activeID).toBe('foo')
    expect(observers).toHaveLength(0)
  })

  it('disconnects the observer even if the article was removed', () => {
    const { article } = createArticle()
    const { unmount } = renderHook(() => useHeadings(nodes))
    article.remove()

    unmount()

    expect(observers[0].disconnect).toHaveBeenCalledOnce()
  })

  it('tracks new headings and drops a stale active ID when the article changes', () => {
    const { article, second } = createArticle()
    const { result, rerender } = renderHook(({ nodes }) => useHeadings(nodes), {
      initialProps: { nodes }
    })
    act(() => observers[0].trigger(second, true))

    const heading = document.createElement('h2')
    heading.id = 'new-heading'
    article.replaceChildren(heading)
    rerender({
      nodes: [{ id: 'new-heading', text: 'New heading', children: [] }]
    })

    expect(result.current.activeID).toBe('new-heading')
    expect(observers[0].disconnect).toHaveBeenCalledOnce()
    expect(observers[1].observe).toHaveBeenCalledWith(heading)

    act(() => observers[1].trigger(heading, true))
    expect(result.current.activeID).toBe('new-heading')
  })
})
