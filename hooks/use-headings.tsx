import type { TocHeadingNode } from '@/types'

import { useState, useSyncExternalStore } from 'react'

const initialSnapshot: {
  tocTree: TocHeadingNode[]
  activeID: string | null
} = { tocTree: [], activeID: null }

const getHeadingLevel = (heading: Element) => {
  const tagName = heading.tagName.toLowerCase()

  const headingLevels: Record<string, number> = { h2: 2, h3: 3, h4: 4 }
  if (tagName in headingLevels) return headingLevels[tagName]

  return null
}

const buildTocTree = (headings: Element[]): TocHeadingNode[] => {
  const roots: TocHeadingNode[] = []
  const stack: { level: number; node: TocHeadingNode }[] = []

  headings.forEach((heading) => {
    const level = getHeadingLevel(heading)
    if (level === null) return

    const node: TocHeadingNode = { heading, children: [] }

    while (stack.length > 0 && stack[stack.length - 1].level >= level) {
      stack.pop()
    }

    const lastInStack = stack.at(-1)
    const parent = lastInStack?.node

    if (parent) {
      parent.children.push(node)
    } else {
      roots.push(node)
    }

    stack.push({ level, node })
  })

  return roots
}

function createHeadingsStore() {
  let snapshot = initialSnapshot

  function subscribe(onChange: () => void) {
    let scrollY = 0
    const headings = Array.from(
      document.querySelectorAll(
        'article h2[id], article h3[id], article h4[id]'
      )
    )

    snapshot = {
      tocTree: buildTocTree(headings),
      activeID: headings[0]?.id ?? null
    }

    function updateActiveID(activeID: string | null) {
      if (snapshot.activeID === activeID) return

      snapshot = { ...snapshot, activeID }
      onChange()
    }

    if (headings.length > 0) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const id = entry.target.getAttribute('id')

            if (entry.isIntersecting) {
              updateActiveID(id)
              scrollY = window.scrollY
            } else {
              const diff = scrollY - window.scrollY
              const isScrollingUp = diff > 0
              const currentIndex = headings.findIndex(
                (heading) => heading.id === id
              )
              const prevEntry = headings[currentIndex - 1]
              const prevId = prevEntry?.id

              if (isScrollingUp && prevId) {
                updateActiveID(prevId)
              }
            }
          })
        },
        {
          // The value needs to consider the scroll-margin-top value of the headings.
          rootMargin: '0px 0px -90% 0px'
        }
      )

      headings.forEach((heading) => {
        const currentHeading = document.getElementById(heading.id)

        if (currentHeading) {
          observer.observe(currentHeading)
        }
      })

      return () => {
        headings.forEach((heading) => {
          const currentHeading = document.getElementById(heading.id)

          if (currentHeading) {
            observer.unobserve(currentHeading)
          }
        })
      }
    }

    return () => {}
  }

  return { subscribe, getSnapshot: () => snapshot }
}

function getServerSnapshot() {
  return initialSnapshot
}

export function useHeadings() {
  const [store] = useState(createHeadingsStore)

  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    getServerSnapshot
  )
}
