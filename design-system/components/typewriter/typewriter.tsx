'use client'
import type { Phase, TypewriterProps } from './typewriter.types'

import { useEffect, useState } from 'react'

import { useReducedMotion } from '@/hooks'
import { typewriter } from './typewriter.styles'

export const Typewriter = ({
  words,
  typingInterval = 100,
  pausingInterval = 500,
  deletingInterval = 100,
  loop = false
}: TypewriterProps) => {
  const [phase, setPhase] = useState<Phase>('typing')
  const [typedString, setTypedString] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const hasReducedMotion = useReducedMotion()

  useEffect(() => {
    if (hasReducedMotion) {
      return
    }

    switch (phase) {
      case 'typing': {
        const nextTypedString = words[selectedIndex].slice(
          0,
          typedString.length + 1
        )

        const timeout = setTimeout(() => {
          setTypedString(nextTypedString)

          if (nextTypedString === words[selectedIndex]) {
            setPhase('pausing')
          }
        }, typingInterval)

        return () => clearTimeout(timeout)
      }

      case 'deleting': {
        const nextRemainingWord = words[selectedIndex].slice(
          0,
          typedString.length - 1
        )

        const timeout = setTimeout(() => {
          setTypedString(nextRemainingWord)

          if (!nextRemainingWord) {
            const nextIndex = selectedIndex + 1
            setSelectedIndex(words[nextIndex] ? nextIndex : 0)
            setPhase('typing')
          }
        }, deletingInterval)

        return () => clearTimeout(timeout)
      }

      case 'pausing':
        if (loop === false && selectedIndex === words.length - 1) break
      //falls through in loop mode

      default: {
        const timeout = setTimeout(() => {
          setPhase('deleting')
        }, pausingInterval)

        return () => clearTimeout(timeout)
      }
    }
  }, [
    words,
    typedString,
    selectedIndex,
    phase,
    loop,
    pausingInterval,
    typingInterval,
    deletingInterval,
    hasReducedMotion
  ])

  return (
    <span className={typewriter()} aria-hidden="true">
      {hasReducedMotion ? words.at(-1) : typedString}
    </span>
  )
}
