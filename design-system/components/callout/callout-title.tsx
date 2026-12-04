import { styled } from '@/styled-system/jsx'
import { small } from '../../elements'

const Paragraph = styled('p', small)

export const CalloutTitle = styled(Paragraph, {
  base: {
    display: 'block',
    width: '100%',
    marginBottom: {
      base: 's',
      md: 'm'
    }
  },
  defaultVariants: {
    size: 'm',
    color: 'contrast'
  }
})
