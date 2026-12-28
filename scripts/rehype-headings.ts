import type { Nodes, Root } from 'hast'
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

    function visit(node: Nodes) {
      if (node.type === 'element' && /^h[234]$/.test(node.tagName)) {
        const level = Number(node.tagName[1])
        const text = getHeadingText(node)
        const heading: TocHeadingNode = {
          id: slugify(text),
          text,
          children: []
        }
        node.properties.id = heading.id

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
      }

      if ('children' in node) {
        node.children.forEach(visit)
      }
    }

    visit(tree)
  }
}
