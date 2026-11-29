'use client'
import type { ReactNode } from 'react'

import type { Locale } from '@/types'

import { usePathname } from 'next/navigation'

import { getLocaleFromPath } from '@/lib'

export const NotFoundContent = ({
  contents
}: {
  contents: Record<Locale, ReactNode>
}) => contents[getLocaleFromPath(usePathname())]
