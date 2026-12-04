import type { CalloutProps } from './callout.types'

import { useId } from 'react'

import { css } from '@/styled-system/css'
import { callout } from './callout.styles'
import { calloutIcon } from './callout-icon'
import { CalloutTitle } from './callout-title'

export const Callout = (props: CalloutProps) => {
  const { children, css: cssProp, title, ...calloutVariantProps } = props
  const titleId = useId()

  return (
    <div
      role="note"
      aria-labelledby={title ? titleId : undefined}
      className={css(callout.raw(calloutVariantProps), cssProp)}
    >
      {calloutVariantProps.variant
        ? calloutIcon[calloutVariantProps.variant]
        : calloutIcon.info}
      {title ? <CalloutTitle id={titleId}>{title}</CalloutTitle> : null}
      {children}
    </div>
  )
}
