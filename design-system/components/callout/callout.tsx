import type { CalloutProps } from './callout.types'

import { useId } from 'react'

import { CalloutContainer } from './callout.styles'
import { calloutIcon } from './callout-icon'
import { CalloutTitle } from './callout-title'

export const Callout = (props: CalloutProps) => {
  const { children, css: cssProp, title, ...calloutVariantProps } = props
  const titleId = useId()

  return (
    <CalloutContainer
      role="note"
      aria-labelledby={title ? titleId : undefined}
      css={cssProp}
      {...calloutVariantProps}
    >
      {calloutVariantProps.variant
        ? calloutIcon[calloutVariantProps.variant]
        : calloutIcon.info}
      {title ? <CalloutTitle id={titleId}>{title}</CalloutTitle> : null}
      {children}
    </CalloutContainer>
  )
}
