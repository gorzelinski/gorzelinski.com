import type { ReactNode } from 'react'

import type { TocHeadingNode } from '@/types'

export type TocElementProps = {
  heading: Pick<TocHeadingNode, 'id' | 'text'>
  activeID: string | null
  children?: ReactNode
}
