import { cva } from '@/styled-system/css'
import { sharedTransitionProperties } from '../../utils'

export const radio = cva({
  base: {
    flexShrink: 0,
    width: '1em',
    height: '1em',
    margin: '0',
    border: 'gray.subtle',
    borderRadius: 'circle',
    backgroundColor: 'gray.900',
    transitionProperty: 'background-color, border-color, box-shadow',
    ...sharedTransitionProperties,
    appearance: 'none',
    cursor: 'pointer',
    '&:enabled:hover': {
      borderColor: 'primary.400'
    },
    'label:hover > &': {
      _enabled: {
        borderColor: 'primary.400'
      }
    },
    _checked: {
      borderColor: 'primary.400',
      backgroundColor: 'primary.400',
      boxShadow: 'inset 0 0 0 0.2em token(colors.gray.900)'
    },
    _focusVisible: {
      outline: 'primary.regular',
      outlineOffset: '2xs'
    },
    _disabled: {
      borderColor: 'gray.700',
      backgroundColor: 'gray.800',
      cursor: 'not-allowed',
      _checked: {
        backgroundColor: 'gray.500',
        boxShadow: 'inset 0 0 0 0.2em token(colors.gray.800)'
      }
    }
  }
})
