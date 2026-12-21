import { css, cva } from '@/styled-system/css'
import { sharedTransitionProperties } from '../../utils'

const selected = {
  backgroundColor: 'gray.900',
  color: 'gray.50',
  boxShadow: 'neumorphism.closest'
} as const

export const themeSwitch = css.raw({
  display: 'inline-flex',
  gap: 'xs',
  padding: 'xs',
  borderRadius: 'l',
  backgroundColor: 'gray.800',
  transitionProperty: 'background-color',
  ...sharedTransitionProperties
})

const themeSegment = cva({
  variants: {
    value: {
      light: {
        'html[data-color-mode=light] &': selected
      },
      dark: {
        'html[data-color-mode=dark] &': selected
      },
      system: {
        'html:not([data-color-mode]) &': selected
      }
    }
  }
})

export const themeSegments = {
  light: themeSegment.raw({ value: 'light' }),
  dark: themeSegment.raw({ value: 'dark' }),
  system: themeSegment.raw({ value: 'system' })
}
