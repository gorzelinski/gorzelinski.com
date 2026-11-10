import { cva } from '@/styled-system/css'

export const calloutTitle = cva({
  base: {
    width: '100%',
    color: 'gray.0',
    marginBottom: {
      base: 's',
      md: 'm'
    }
  },
  defaultVariants: {
    size: 'm'
  }
})
