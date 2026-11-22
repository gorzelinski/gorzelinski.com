import { cva } from '@/styled-system/css'

export const label = cva({
  base: {
    '&:has(> input[type=radio])': {
      paddingBlock: '2xs'
    },
    '&:has(> input[type=radio]:enabled)': {
      cursor: 'pointer',
      _hover: {
        color: 'gray.200'
      }
    },
    '&:has(> input[type=radio]:disabled)': {
      cursor: 'not-allowed'
    }
  }
})
