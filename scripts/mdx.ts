import type { ReactElement } from 'react'
import type { Pluggable } from 'unified'

import type { LINKS } from '@/constants'
import type {
  Locale,
  MDX,
  MDXTypes,
  Pages,
  Post,
  Project,
  TocHeadingNode
} from '@/types'

import fs from 'fs/promises'
import { unstable_cache } from 'next/cache'
import { notFound } from 'next/navigation'
import { compileMDX } from 'next-mdx-remote/rsc'
import path from 'path'
import rehypeKatex from 'rehype-katex'
import rehypeMdxCodeProps from 'rehype-mdx-code-props'
import rehypeUnwrapImages from 'rehype-unwrap-images'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'

import { compareDates, localizeFileName, localizeSlug } from '@/lib'
import { getMDXComponents } from '@/mdx-components'
import {
  enrichFrontmatter,
  isFrontmatterMatchingQuery,
  scoreSharedFrontmatter
} from './frontmatter'
import { rehypeHeadings } from './rehype-headings'

class MDXNotFoundError extends Error {
  constructor(public filePath: string) {
    super(`MDX file not found: ${filePath}`)
    this.name = 'MDXNotFoundError'
  }
}

async function readMDX<Type extends MDXTypes>(
  page: Pages,
  slug: string,
  lang: Locale
) {
  const filePath = path.normalize(
    path.join(
      process.cwd(),
      'content',
      page,
      `${slug}/`,
      localizeFileName('index', 'mdx', lang)
    )
  )
  let file: string
  try {
    file = await fs.readFile(filePath, 'utf-8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') {
      throw new MDXNotFoundError(filePath)
    }

    throw error
  }

  const toc: TocHeadingNode[] = []
  const { frontmatter, content } = await compileMDX<
    Extract<MDX['frontmatter'], { type: Type }>
  >({
    source: file,
    components: getMDXComponents(page, slug),
    options: {
      parseFrontmatter: true,
      mdxOptions: {
        format: 'mdx',
        remarkPlugins: [remarkGfm, remarkMath],
        rehypePlugins: [
          [rehypeHeadings, toc],
          rehypeKatex as Pluggable,
          rehypeMdxCodeProps as Pluggable,
          rehypeUnwrapImages as Pluggable
        ]
      }
    }
  })
  enrichFrontmatter(frontmatter, { page, slug, lang, file })

  return {
    frontmatter,
    content,
    toc
  }
}

export async function getMDX<Type extends MDXTypes>(
  page: Pages,
  slug: string,
  lang: Locale
) {
  try {
    return await readMDX<Type>(page, slug, lang)
  } catch (error) {
    if (error instanceof MDXNotFoundError) {
      notFound()
    }

    throw error
  }
}

export const getCachedMDX = unstable_cache(
  async <Type extends MDXTypes>(page: Pages, slug: string, lang: Locale) =>
    readMDX<Type>(page, slug, lang)
)

export async function getMDXSlugs(
  page: Extract<Pages, (typeof LINKS)['blog' | 'portfolio']>
) {
  const slugs = await fs.readdir(path.join(process.cwd(), 'content', page))

  return slugs
}

function sortMDXes<Type extends MDXTypes>(
  mdxes: {
    frontmatter: Extract<MDX['frontmatter'], { type: Type }>
    content: ReactElement
  }[],
  sort: 'asc' | 'desc'
) {
  return mdxes.sort((prev, next) =>
    compareDates(prev.frontmatter.date, next.frontmatter.date, sort)
  )
}

export async function getMDXes<Type extends MDXTypes>(
  page: Extract<Pages, (typeof LINKS)['blog' | 'portfolio']>,
  lang: Locale,
  number: number | 'all' = 'all',
  sort: 'asc' | 'desc' | 'none' = 'none'
) {
  const slugs = await getMDXSlugs(page)
  const mdxes = await Promise.all(
    slugs.map((slug) => getCachedMDX<Type>(page, slug, lang))
  )
  const sorted = sort === 'none' ? mdxes : sortMDXes<Type>(mdxes, sort)
  const filtered =
    number === 'all' ? sorted : sorted.filter((_, index) => index < number)

  return filtered
}

export async function createMDXPagination(
  page: Extract<Pages, (typeof LINKS)['blog' | 'portfolio']>,
  slug: string,
  lang: Locale
) {
  const mdxes = await getMDXes(page, lang, 'all', 'desc')
  const currentIndex = mdxes.findIndex(
    (mdx) => mdx.frontmatter.slug === localizeSlug(page, slug, lang)
  )

  if (currentIndex === -1) {
    return {
      prev: null,
      next: null
    }
  }

  const prevMDX =
    currentIndex === mdxes.length - 1 ? null : mdxes[currentIndex + 1]
  const nextMDX = currentIndex === 0 ? null : mdxes[currentIndex - 1]

  const prev = prevMDX && {
    title: prevMDX.frontmatter.title,
    slug: prevMDX.frontmatter.slug
  }

  const next = nextMDX && {
    title: nextMDX.frontmatter.title,
    slug: nextMDX.frontmatter.slug
  }

  return {
    prev,
    next
  }
}

export async function getRelatedMDXes<Type extends MDXTypes>(
  mdx: Type extends 'post' ? Post : Project,
  page: Extract<Pages, (typeof LINKS)['blog' | 'portfolio']>,
  lang: Locale,
  number: number | 'all' = 'all'
) {
  const mdxes = await getMDXes<Type>(page, lang)

  const related = mdxes
    .filter((relatedMDX) => relatedMDX.frontmatter.slug !== mdx.slug)
    .map((relatedMDX) => ({
      mdx: relatedMDX,
      score: scoreSharedFrontmatter(relatedMDX.frontmatter, mdx)
    }))
    .filter(({ score }) => score > 0)
    .sort((first, second) => {
      if (second.score !== first.score) {
        return second.score - first.score
      }

      return compareDates(
        first.mdx.frontmatter.date,
        second.mdx.frontmatter.date
      )
    })
    .map(({ mdx: relatedMDX }) => relatedMDX)

  const filtered = number === 'all' ? related : related.slice(0, number)

  return filtered
}

export async function searchMDXes<Type extends MDXTypes>(
  page: Extract<Pages, (typeof LINKS)['blog' | 'portfolio']>,
  lang: Locale,
  query: string
) {
  const mdxes = await getMDXes<Type>(page, lang, 'all', 'desc')

  if (!query) return mdxes

  return mdxes.filter(({ frontmatter }) =>
    isFrontmatterMatchingQuery(frontmatter, query)
  )
}
