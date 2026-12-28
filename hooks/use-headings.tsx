import type { TocHeadingNode } from '@/types'

import { useEffect, useMemo, useState } from 'react'

function getHeadingIDs(nodes: TocHeadingNode[]): string[] {
  return nodes.flatMap(({ id, children }) => [id, ...getHeadingIDs(children)])
}

export function useHeadings(nodes: TocHeadingNode[]) {
  const headingIDs = useMemo(() => getHeadingIDs(nodes), [nodes])
  const [activeID, setActiveID] = useState<string | null>(null)

  useEffect(() => {
    let scrollY = 0
    const headings = headingIDs
      .map((id) => document.getElementById(id))
      .filter((heading) => heading !== null)

    if (headings.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id

          if (entry.isIntersecting) {
            setActiveID(id)
            scrollY = window.scrollY
          } else {
            const isScrollingUp = scrollY - window.scrollY > 0
            const currentIndex = headings.findIndex(
              (heading) => heading.id === id
            )
            const prevID = headings[currentIndex - 1]?.id

            if (isScrollingUp && prevID) {
              setActiveID(prevID)
            }
          }
        })
      },
      {
        // The value needs to consider the scroll-margin-top value of the headings.
        rootMargin: '0px 0px -90% 0px'
      }
    )

    headings.forEach((heading) => observer.observe(heading))

    return () => observer.disconnect()
  }, [headingIDs])

  if (activeID !== null && headingIDs.includes(activeID)) {
    return { activeID }
  }

  return { activeID: headingIDs[0] ?? null }
}
