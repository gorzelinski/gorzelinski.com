import { styled } from '@/styled-system/jsx'
import { radio } from './radio.styles'

export const Radio = styled('input', radio, {
  defaultProps: { type: 'radio' }
})
