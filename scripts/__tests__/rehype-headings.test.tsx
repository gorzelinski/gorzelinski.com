import type { TocHeadingNode } from '@/types'

import { compileMDX } from 'next-mdx-remote/rsc'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { getMDXComponents } from '@/mdx-components'
import { rehypeHeadings } from '../rehype-headings'

async function compileHeadings(source: string) {
  const toc: TocHeadingNode[] = []
  const { content } = await compileMDX({
    source,
    components: getMDXComponents('/blog/', 'test'),
    options: {
      mdxOptions: { rehypePlugins: [[rehypeHeadings, toc]] }
    }
  })

  return { toc, content }
}

describe('rehypeHeadings', () => {
  it('builds a hierarchy while preserving skipped levels and sibling order', async () => {
    const { toc } = await compileHeadings(
      '## First\n\n#### Nested\n\n### Sibling\n\n## Second'
    )

    expect(toc).toEqual([
      {
        id: 'first',
        text: 'First',
        children: [
          { id: 'nested', text: 'Nested', children: [] },
          { id: 'sibling', text: 'Sibling', children: [] }
        ]
      },
      { id: 'second', text: 'Second', children: [] }
    ])
  })

  it('uses the same text and IDs for rich headings, rendered anchors, and TOC entries', async () => {
    const { toc, content } = await compileHeadings(
      '## **Zażółć** `gęślą` [jaźń](https://example.com)\n\n' +
        '### Working with <Abbr title="Document Object Model">DOM</Abbr>\n\n' +
        '#### Next.js & React'
    )
    const container = document.createElement('div')
    container.innerHTML = renderToStaticMarkup(content)

    expect(toc).toEqual([
      {
        id: 'zazolc-gesla-jazn',
        text: 'Zażółć gęślą jaźń',
        children: [
          {
            id: 'working-with-dom',
            text: 'Working with DOM',
            children: [
              { id: 'next-js-react', text: 'Next.js & React', children: [] }
            ]
          }
        ]
      }
    ])
    expect(
      Array.from(container.querySelectorAll('h2, h3, h4'), (heading) => ({
        id: heading.id,
        text: heading.textContent
      }))
    ).toEqual([
      { id: 'zazolc-gesla-jazn', text: 'Zażółć gęślą jaźń' },
      { id: 'working-with-dom', text: 'Working with DOM' },
      { id: 'next-js-react', text: 'Next.js & React' }
    ])
  })

  it('ignores titles, unsupported levels, and headings inside code blocks', async () => {
    const { toc } = await compileHeadings(
      '# Title\n\n##### Small heading\n\n```md\n## Example only\n```\n\nText.'
    )

    expect(toc).toEqual([])
  })

  it('generates unique IDs for repeated and equivalent slugs without taking another heading’s original slug', async () => {
    const { toc, content } = await compileHeadings(
      '## Intro\n\n### Intro\n\n## Intro-1\n\n## Intró!\n\n## Intro-2'
    )
    const container = document.createElement('div')
    container.innerHTML = renderToStaticMarkup(content)

    expect(toc).toEqual([
      {
        id: 'intro',
        text: 'Intro',
        children: [{ id: 'intro-3', text: 'Intro', children: [] }]
      },
      { id: 'intro-1', text: 'Intro-1', children: [] },
      { id: 'intro-4', text: 'Intró!', children: [] },
      { id: 'intro-2', text: 'Intro-2', children: [] }
    ])
    expect(
      Array.from(container.querySelectorAll('h2, h3'), (heading) => heading.id)
    ).toEqual(['intro', 'intro-3', 'intro-1', 'intro-4', 'intro-2'])
  })

  it('generates nonempty unique IDs when heading text has no slug', async () => {
    const { toc, content } = await compileHeadings(
      '## ✨\n\n## ✨\n\n## Section'
    )
    const container = document.createElement('div')
    container.innerHTML = renderToStaticMarkup(content)

    expect(toc.map(({ id }) => id)).toEqual([
      'section-1',
      'section-2',
      'section'
    ])
    expect(
      Array.from(container.querySelectorAll('h2'), (heading) => heading.id)
    ).toEqual(toc.map(({ id }) => id))
  })

  it('keeps heading data isolated between documents', async () => {
    const [first, second] = await Promise.all([
      compileHeadings('## First\n\n## First'),
      compileHeadings('## First\n\n## First')
    ])

    const expected = [
      { id: 'first', text: 'First', children: [] },
      { id: 'first-1', text: 'First', children: [] }
    ]
    expect(first.toc).toEqual(expected)
    expect(second.toc).toEqual(expected)
  })
})
