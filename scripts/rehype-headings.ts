import type { Element, Nodes, Root } from 'hast'
import type { Plugin } from 'unified'

import type { TocHeadingNode } from '@/types'

import { slugify } from '@/lib'

function getHeadingText(node: Nodes): string {
  if (node.type === 'text') return node.value

  if ('children' in node) {
    return node.children.map(getHeadingText).join('')
  }

  return ''
}

export const rehypeHeadings: Plugin<[TocHeadingNode[]], Root> = (toc) => {
  return (tree) => {
    const stack: { level: number; node: TocHeadingNode }[] = []
    const headings: { element: Element; text: string; slug: string }[] = []

    function visit(node: Nodes) {
      if (node.type === 'element' && /^h[234]$/.test(node.tagName)) {
        const text = getHeadingText(node)
        headings.push({ element: node, text, slug: slugify(text) })
      }

      if ('children' in node) {
        node.children.forEach(visit)
      }
    }

    visit(tree)

    const reservedSlugs = new Set(
      headings.map(({ slug }) => slug).filter(Boolean)
    )
    const usedIDs = new Set<string>()

    headings.forEach(({ element, text, slug }) => {
      const base = slug || 'section'
      let id = base
      let suffix = 1

      while (usedIDs.has(id) || (id !== slug && reservedSlugs.has(id))) {
        id = `${base}-${suffix++}`
      }

      usedIDs.add(id)
      element.properties.id = id

      const level = Number(element.tagName[1])
      const heading: TocHeadingNode = { id, text, children: [] }

      while (stack.length > 0 && stack[stack.length - 1].level >= level) {
        stack.pop()
      }

      const parent = stack.at(-1)?.node
      if (parent) {
        parent.children.push(heading)
      } else {
        toc.push(heading)
      }

      stack.push({ level, node: heading })
    })
  }
}
